const {pool} = require("../config/database.js")

async function identifyContact(req, res) {
    try {
        const { email, phoneNumber } = req.body;

        if (!email && !phoneNumber) {
            return res.status(400).json({
                error: 'Either email or phoneNumber must be provided'
            });
        }

        const phone = phoneNumber ? String(phoneNumber) : null;

        // Find existing contacts
        const [existing] = await pool.query(
            `SELECT * FROM Contact 
             WHERE (email = ? OR phoneNumber = ?) 
             AND deletedAt IS NULL 
             ORDER BY createdAt ASC`,
            [email, phone]
        );

        // No existing contacts - create new primary
        if (existing.length === 0) {
            const [result] = await pool.query(
                `INSERT INTO Contact (phoneNumber, email, linkPrecedence) 
                 VALUES (?, ?, 'primary')`,
                [phone, email]
            );

            const response = {
                contact: {
                    primaryContactId: result.insertId,
                    emails: email ? [email] : [],
                    phoneNumbers: phone ? [phone] : [],
                    secondaryContactIds: []
                }
            };
            console.log('Response:', JSON.stringify(response, null, 2));
            return res.json(response);
        }

        let primaryContacts = existing.filter(c => c.linkPrecedence === 'primary');

        // If multiple primaries, merge them (convert newer ones to secondary)
        if (primaryContacts.length > 1) {
            const oldestPrimary = primaryContacts.reduce((oldest, current) =>
                new Date(oldest.createdAt) < new Date(current.createdAt) ? oldest : current
            );

            for (const contact of primaryContacts) {
                if (contact.id !== oldestPrimary.id) {
                    await pool.query(
                        `UPDATE Contact 
                         SET linkPrecedence = 'secondary', linkedId = ? 
                         WHERE id = ?`,
                        [oldestPrimary.id, contact.id]
                    );

                    await pool.query(
                        `UPDATE Contact SET linkedId = ? WHERE linkedId = ?`,
                        [oldestPrimary.id, contact.id]
                    );
                }
            }

            primaryContacts = [oldestPrimary];
        }

        const primaryContact = primaryContacts[0];

        const hasEmailMatch = existing.some(c => c.email === email);
        const hasPhoneMatch = existing.some(c => c.phoneNumber === phone);
        const hasNewInfo = (!hasEmailMatch && email) || (!hasPhoneMatch && phone);

        if (hasNewInfo) {
            await pool.query(
                `INSERT INTO Contact (phoneNumber, email, linkedId, linkPrecedence) 
                 VALUES (?, ?, ?, 'secondary')`,
                [phone, email, primaryContact.id]
            );
        }

        const [allContacts] = await pool.query(
            `SELECT * FROM Contact 
             WHERE id = ? OR linkedId = ? OR id IN (SELECT linkedId FROM Contact WHERE id = ?)
             AND deletedAt IS NULL`,
            [primaryContact.id, primaryContact.id, primaryContact.id]
        );

        const emails = [...new Set(allContacts.map(c => c.email).filter(Boolean))];
        const phones = [...new Set(allContacts.map(c => c.phoneNumber).filter(Boolean))];
        const secondaryIds = allContacts
            .filter(c => c.linkPrecedence === 'secondary')
            .map(c => c.id);

        const response = {
            contact: {
                primaryContactId: primaryContact.id,
                emails: emails,
                phoneNumbers: phones,
                secondaryContactIds: secondaryIds
            }
        };

        console.log('Response:', JSON.stringify(response, null, 2));
        res.json(response);

    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
}

module.exports = {identifyContact}
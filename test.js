const testCases = [
    {
        name: "1. New customer",
        request: { email: "new@example.com", phoneNumber: "999999" }
    },
    {
        name: "2. Existing phone, new email",
        request: { email: "doc@hillvalley.edu", phoneNumber: "123456" }
    },
    {
        name: "3. Existing email only",
        request: { email: "lorraine@hillvalley.edu", phoneNumber: null }
    },
    {
        name: "4. Existing phone only",
        request: { email: null, phoneNumber: "123456" }
    },
    {
        name: "5. Merge two primaries",
        request: { email: "george@hillvalley.edu", phoneNumber: "717171" }
    }
];

async function runTests() {
    for (const test of testCases) {
        console.log(`\n${test.name}`);
        console.log('Request:', JSON.stringify(test.request));
        
        try {
            const response = await fetch('http://localhost:3000/identify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(test.request)
            });
            
            const data = await response.json();
            console.log('Response:', JSON.stringify(data, null, 2));
        } catch (error) {
            console.log('Error:', error.message);
        }
        console.log('...');
    }
}

if (require.main === module) {
    runTests();
}
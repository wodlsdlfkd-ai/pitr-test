import fs from 'fs';

const env = fs.readFileSync('.env.local', 'utf-8');
const key = env.split('=')[1].trim();

async function run() {
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.models) {
        console.log(JSON.stringify(data.models.map(m => m.name), null, 2));
    } else {
        console.log("Error:", data);
    }
}
run();

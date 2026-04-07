const axios = require('axios');

async function test() {
  try {
    const res = await axios.post('http://localhost:5000/register', {
      name: 'Test User',
      email: 'test' + Math.random() + '@test.com',
      password: 'password123'
    });
    console.log('Success:', res.data);
  } catch (error) {
    if (error.response) {
      console.error('Error from server:', error.response.data);
    } else {
      console.error('General error:', error.message);
    }
  }
}
test();

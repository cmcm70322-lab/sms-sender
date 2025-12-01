// Netlify Function: SMS 발송 (알리고 API)
const https = require('https');
const querystring = require('querystring');

exports.handler = async (event, context) => {
  // CORS preflight
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
      body: '',
    };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  try {
    const data = JSON.parse(event.body);
    const { userId, apiKey, sender, receiver, message, title } = data;

    if (!userId || !apiKey || !sender || !receiver || !message) {
      return {
        statusCode: 400,
        headers: { 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({ error: '필수 파라미터가 누락되었습니다.' }),
      };
    }

    // 알리고 API 호출
    const postData = querystring.stringify({
      key: apiKey,
      user_id: userId,
      sender: sender.replace(/-/g, ''),
      receiver: receiver.replace(/-/g, ''),
      msg: message,
      msg_type: 'LMS',
      title: title || '[노동법률 다현]'
    });

    const result = await new Promise((resolve, reject) => {
      const options = {
        hostname: 'apis.aligo.in',
        port: 443,
        path: '/send/',
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Content-Length': Buffer.byteLength(postData)
        }
      };

      const req = https.request(options, (res) => {
        let body = '';
        res.on('data', (chunk) => body += chunk);
        res.on('end', () => {
          try {
            resolve(JSON.parse(body));
          } catch (e) {
            resolve({ result_code: '-1', message: body });
          }
        });
      });

      req.on('error', reject);
      req.write(postData);
      req.end();
    });

    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(result),
    };

  } catch (error) {
    return {
      statusCode: 500,
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ error: error.message }),
    };
  }
};

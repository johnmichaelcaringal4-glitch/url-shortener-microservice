require('dotenv').config();

const express = require('express');
const cors = require('cors');
const dns = require('dns');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.use('/public', express.static(`${__dirname}/public`));

app.get('/', function(req, res) {
  res.sendFile(__dirname + '/views/index.html');
});

app.get('/api/hello', function(req, res) {
  res.json({ greeting: 'hello API' });
});

const urls = [];
let shortId = 1;

app.post('/api/shorturl', function(req, res) {
  const originalUrl = req.body.url;

  let parsedUrl;

  try {
    if (
      typeof originalUrl !== 'string' ||
      !/^https?:\/\//i.test(originalUrl)
    ) {
      return res.json({ error: 'invalid url' });
    }

    parsedUrl = new URL(originalUrl);

    if (
      parsedUrl.protocol !== 'http:' &&
      parsedUrl.protocol !== 'https:'
    ) {
      return res.json({ error: 'invalid url' });
    }
  } catch (err) {
    return res.json({ error: 'invalid url' });
  }

  dns.lookup(parsedUrl.hostname, function(err) {
    if (err) {
      return res.json({ error: 'invalid url' });
    }

    const existingUrl = urls.find(
      item => item.original_url === originalUrl
    );

    if (existingUrl) {
      return res.json(existingUrl);
    }

    const newUrl = {
      original_url: originalUrl,
      short_url: shortId++
    };

    urls.push(newUrl);

    res.json(newUrl);
  });
});

app.get('/api/shorturl/:short_url', function(req, res) {
  const shortUrl = Number(req.params.short_url);

  const foundUrl = urls.find(
    item => item.short_url === shortUrl
  );

  if (!foundUrl) {
    return res.json({ error: 'No short URL found' });
  }

  res.redirect(foundUrl.original_url);
});

app.listen(port, function() {
  console.log('Your app is listening on port ' + port);
});
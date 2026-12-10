'use strict';
// node push/test.js
const assert = require('assert');
const { validSub, freshPosts } = require('./server');
const keys = { p256dh: 'a', auth: 'b' };
assert(validSub({ endpoint: 'https://fcm.googleapis.com/fcm/send/x', keys }));
assert(validSub({ endpoint: 'https://wns2-pn1p.notify.windows.com/w/?token=x', keys }));
assert(validSub({ endpoint: 'https://jmt17.google.com/fcm/send/x', keys }));
assert(!validSub({ endpoint: 'https://fcm.googleapis.com.evil.com/x', keys }));
assert(!validSub({ endpoint: 'https://evilfcm.googleapis.com/x', keys }));
assert(!validSub({ endpoint: 'http://fcm.googleapis.com/x', keys }));
assert(!validSub({ endpoint: 'https://127.0.0.1/x', keys }));
assert(!validSub({ endpoint: 'https://fcm.googleapis.com/x' }));
assert(!validSub(null));
assert.deepStrictEqual(freshPosts(['a'], [{ url: 'a' }, { url: 'b' }]), [{ url: 'b' }]);
console.log('ok');

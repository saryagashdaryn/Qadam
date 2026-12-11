/* Read-only live feed; only consented public wishes. */
(function () {
  'use strict';
  var endpoint = "https://script.google.com/macros/s/AKfycbxcdk4qvK7qyiEi40oA87CG9CtZrh98Z1KxmGvx3_MGgc11du0Hty5tQGooG4ksetJI7w/exec";
  var lastLive = null;
  var inFlight = null;
  function validate(data) {
    if (!data || data.error || !Array.isArray(data.wishes)) throw new Error('Invalid wishes feed');
    var ids = new Set();
    var wishes = data.wishes.map(function (w) {
      if (!w || typeof w.id !== 'string' || !w.id || ids.has(w.id) ||
          typeof w.name !== 'string' || !w.name.trim() ||
          typeof w.message !== 'string' || !w.message.trim() ||
          ['teacher','student','parent','alumni'].indexOf(w.role) < 0 ||
          typeof w.created_at !== 'string' || !Number.isFinite(Date.parse(w.created_at))) {
        throw new Error('Invalid wish');
      }
      ids.add(w.id);
      return {id:w.id,name:w.name,role:w.role,message:w.message,created_at:w.created_at};
    });
    wishes.sort(function(a,b) { return Date.parse(b.created_at)-Date.parse(a.created_at); });
    return {wishes:wishes,limit:null};
  }
  function live() {
    return new Promise(function(resolve,reject) {
      var script = document.createElement('script');
      var finished = false;
      var timer;
      function finish(error, data) {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        script.remove();
        window.__tilekLiveFeed = function () {};
        if (error) reject(error); else resolve(data);
      }
      window.__tilekLiveFeed = function (data) {
        try { finish(null, validate(data)); }
        catch (error) { finish(error); }
      };
      script.src = endpoint + '?callback=__tilekLiveFeed&_=' + Date.now();
      script.async = true;
      script.referrerPolicy = 'no-referrer';
      script.onerror = function () { finish(new Error('Live feed unavailable')); };
      timer = setTimeout(function () { finish(new Error('Live feed timeout')); }, 15000);
      document.head.appendChild(script);
    });
  }
  function payload() {
    if (!inFlight) {
      inFlight = live().then(function(data) {
        lastLive = data;
        return data;
      }).catch(function(error) {
        if (lastLive) return lastLive;
        return fetch('./wishes.json?v=live-20261211', {cache:'no-store'}).then(function(response) {
          if (!response.ok) throw error;
          return response.json();
        }).then(validate);
      }).finally(function() { inFlight = null; });
    }
    return inFlight;
  }
  window.__tilekFetchWishes = function () {
    return payload().then(function(data) {
      return new Response(JSON.stringify(data), {status:200,headers:{'Content-Type':'application/json; charset=utf-8'}});
    });
  };
})();

(function () {
  var el = document.getElementById('serviceMap');
  if (!el || typeof L === 'undefined') return;
  var routes = [
    { name: 'Billings Metro', color: '#e74c3c', towns: [['Billings',45.7833,-108.5007],['Lockwood',45.8191,-108.4146],['Huntley',45.9019,-108.3065],['Shepherd',45.9433,-108.3424]], path: [[45.7833,-108.5007],[45.8191,-108.4146],[45.9019,-108.3065],[45.9433,-108.3424]] },
    { name: 'Beartooth Route', color: '#8e44ad', towns: [['Laurel',45.6691,-108.7715],['Joliet',45.4847,-108.9718],['Bridger',45.2955,-108.9154],['Red Lodge',45.1858,-109.2468]], path: [[45.7833,-108.5007],[45.6691,-108.7715],[45.4847,-108.9718],[45.2955,-108.9154],[45.1858,-109.2468]] },
    { name: 'Stillwater Route', color: '#27ae60', towns: [['Park City',45.6305,-108.9184],['Columbus',45.6366,-109.2524],['Absarokee',45.5205,-109.4443],['Fishtail',45.4569,-109.5582]], path: [[45.6691,-108.7715],[45.6305,-108.9184],[45.6366,-109.2524],[45.5205,-109.4443],[45.4569,-109.5582]] },
    { name: 'I-90 West Route', color: '#2980b9', towns: [['Reed Point',45.7099,-109.5437],['Big Timber',45.8344,-109.9554]], path: [[45.6366,-109.2524],[45.7099,-109.5437],[45.8344,-109.9554]] },
    { name: 'Central Montana Route', color: '#e67e22', towns: [['Roundup',46.4452,-108.5418],['Grass Range',47.0247,-108.8018],['Winnett',47.0036,-108.3509],['Roy',47.3311,-108.9584],['Lewistown',47.0625,-109.4282],['Moore',46.9736,-109.6946],['Winifred',47.5622,-109.3757]], path: [[45.7833,-108.5007],[46.4452,-108.5418],[47.0247,-108.8018],[47.0625,-109.4282],[47.5622,-109.3757]], spurs: [[[47.0247,-108.8018],[47.0036,-108.3509]],[[47.0247,-108.8018],[47.3311,-108.9584]],[[47.0625,-109.4282],[46.9736,-109.6946]]] }
  ];
  var map = L.map(el, { scrollWheelZoom: false });
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
  var index = {}; var bounds = [];
  routes.forEach(function (r) {
    L.polyline(r.path, { color: r.color, weight: 4, opacity: 0.85, className: 'route-line' }).addTo(map).bindTooltip(r.name, { sticky: true });
    (r.spurs || []).forEach(function (s) { L.polyline(s, { color: r.color, weight: 4, opacity: 0.85, className: 'route-line' }).addTo(map); });
    r.towns.forEach(function (t) {
      L.circle([t[1], t[2]], { radius: 14000, color: r.color, weight: 0, fillOpacity: 0.10 }).addTo(map);
      var isHub = t[0] === 'Billings';
      var m = L.circleMarker([t[1], t[2]], { radius: isHub ? 11 : 7, color: '#fff', weight: 2, fillColor: isHub ? '#2c3e50' : r.color, fillOpacity: 1 }).addTo(map);
      m.bindPopup('<strong>' + t[0] + '</strong><br>' + (isHub ? 'Home base and warehouse' : r.name) + '<br><span class="map-yes">&#10003; We deliver here</span>');
      index[t[0].toLowerCase()] = { marker: m, name: t[0], route: r.name };
      bounds.push([t[1], t[2]]);
    });
  });
  map.fitBounds(bounds, { padding: [30, 30] });
  var aliases = { 'redlodge': 'red lodge', 'fish tail': 'fishtail', 'reedpoint': 'reed point', 'bigtimber': 'big timber', 'parkcity': 'park city', 'grassrange': 'grass range' };
  function norm(s) { s = (s || '').toLowerCase().replace(/,?\s*(mt|montana)\.?$/, '').replace(/\s+/g, ' ').trim(); return aliases[s] || aliases[s.replace(/ /g, '')] || s; }
  function go(name) { var hit = index[name]; if (!hit) return false; map.flyTo(hit.marker.getLatLng(), 10, { duration: 1.2 }); setTimeout(function () { hit.marker.openPopup(); }, 1250); return hit; }
  var form = document.getElementById('mapSearch'); var input = document.getElementById('mapSearchInput'); var out = document.getElementById('mapSearchResult');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault(); var q = norm(input.value); if (!q) return;
    var hit = go(q);
    if (hit) { out.className = 'map-result yes'; out.innerHTML = '&#10003; Yes! We deliver to <strong>' + hit.name + '</strong> on our ' + hit.route + '. <a href="contact.html">Request a quote</a>'; }
    else { out.className = 'map-result maybe'; out.innerHTML = input.value.replace(/[<>&]/g, '') + ' is not on a regular route yet, but give us a call. We may still be able to serve you. <a href="contact.html">Contact us</a>'; }
  });
  document.querySelectorAll('.town-chip').forEach(function (c) { c.addEventListener('click', function () { var h = go(c.getAttribute('data-town')); if (h && out) { out.className = 'map-result yes'; out.innerHTML = '&#10003; We deliver to <strong>' + h.name + '</strong> on our ' + h.route + '.'; } el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }); });
})();
// Iscrtava zaglavlje, izbornik, podnožje i popis materijala iz podaci/materijali.js
(function () {
  var P = window.PODACI || {};
  var post = P.postavke || {};
  var razredi = P.razredi || [];

  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function vrijednost(k, zamjena) {
    var v = post[k];
    return v && String(v).replace(/\s/g, '') ? String(v) : zamjena;
  }

  var ime = vrijednost('ime', '[Ime Prezime]');
  var predmet = vrijednost('predmet', 'Informatika');
  var skola = vrijednost('skola', 'OŠ [naziv škole]');
  var email = vrijednost('email', '');
  var stranica = document.body.getAttribute('data-stranica');
  var m = location.search.match(/[?&]r=([^&]+)/);
  var odabraniRazred = m ? decodeURIComponent(m[1]) : null;

  // Zaglavlje
  document.getElementById('zaglavlje').innerHTML =
    '<div class="naslov">' + esc(ime) + ' – ' + esc(predmet) + '</div>' +
    '<div class="podnaslov">Materijali za učenike 5. – 8. razreda i izbornu nastavu · ' + esc(skola) + '</div>';

  // Izbornik
  var linkovi = [{ href: 'index.html', tekst: 'Početna', aktivan: stranica === 'pocetna' }];
  razredi.forEach(function (r) {
    linkovi.push({
      href: 'razred.html?r=' + encodeURIComponent(r.id),
      tekst: r.naziv,
      aktivan: stranica === 'razred' && odabraniRazred === String(r.id)
    });
  });
  linkovi.push({ href: 'kontakt.html', tekst: 'Kontakt', aktivan: stranica === 'kontakt' });
  document.getElementById('izbornik').innerHTML = linkovi.map(function (l) {
    return '<a href="' + esc(l.href) + '"' + (l.aktivan ? ' class="aktivan"' : '') + '>' + esc(l.tekst) + '</a>';
  }).join('');

  // Podnožje
  document.getElementById('podnozje').innerHTML =
    '© ' + new Date().getFullYear() + ' ' + esc(ime) + ' · ' + esc(skola);

  // Polja u tekstu
  [].forEach.call(document.querySelectorAll('[data-polje]'), function (el) {
    var k = el.getAttribute('data-polje');
    if (k === 'ime') el.textContent = ime;
    if (k === 'predmet') el.textContent = predmet;
    if (k === 'skola') el.textContent = skola;
  });

  // E-mail na stranici Kontakt
  var ep = document.getElementById('email-poveznica');
  if (ep && email) {
    ep.textContent = email;
    ep.href = 'mailto:' + email;
  }

  document.title = predmet + ' – ' + ime;

  if (stranica === 'razred') prikaziRazred();

  function datumIz(s) {
    var d = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || '');
    return d ? new Date(+d[1], +d[2] - 1, +d[3]) : null;
  }
  function formatDatum(s) {
    var d = datumIz(s);
    return d ? d.getDate() + '. ' + (d.getMonth() + 1) + '. ' + d.getFullYear() + '.' : '';
  }
  function jeNovo(s) {
    var d = datumIz(s);
    if (!d) return false;
    var dana = (new Date() - d) / 86400000;
    return dana >= -1 && dana < 7;
  }
  function klasaVrste(v) {
    v = String(v || '').toLowerCase();
    return /^(pdf|word|ppt|excel|zip|slika|video|link)$/.test(v) ? v : 'ostalo';
  }
  function sigurnaPoveznica(l) {
    l = String(l || '').trim();
    return /^https?:\/\//i.test(l) ? l : 'https://' + l;
  }

  function prikaziRazred() {
    var cilj = document.getElementById('sadrzaj');
    var r = null;
    razredi.forEach(function (x) { if (String(x.id) === odabraniRazred) r = x; });
    if (!r) {
      cilj.innerHTML = '<h1>Razred nije pronađen</h1><p>Odaberi svoj razred u izborniku gore.</p>';
      return;
    }
    document.title = r.naziv + ' – ' + predmet;

    var cjeline = r.cjeline || [];
    var html = '<h1>' + esc(r.naziv) + ' – materijali</h1>';
    if (!cjeline.length) {
      html += '<p class="prazno">Za ovaj razred još nema materijala.</p>';
    }
    cjeline.forEach(function (c) {
      var mat = c.materijali || [];
      html += '<section class="cjelina"><h2>' + esc(c.naziv) + '</h2>';
      if (!mat.length) {
        html += '<p class="prazno">U ovoj cjelini još nema materijala.</p>';
      } else {
        html += '<ul class="popis">';
        mat.forEach(function (x) {
          var jeLink = !!x.link;
          var href = jeLink ? sigurnaPoveznica(x.link)
            : String(x.datoteka || '').split('/').map(encodeURIComponent).join('/');
          var meta = [x.opis, formatDatum(x.datum), x.velicina].filter(function (v) { return v; });
          html += '<li class="materijal">' +
            '<span class="vrsta v-' + klasaVrste(x.vrsta) + '">' + esc(x.vrsta || 'DAT.') + '</span>' +
            '<div class="info">' +
              '<a class="ime" href="' + esc(href) + '" target="_blank" rel="noopener">' + esc(x.naslov) + '</a>' +
              (jeNovo(x.datum) ? ' <span class="novo">NOVO</span>' : '') +
              (meta.length ? '<div class="meta">' + meta.map(esc).join(' · ') + '</div>' : '') +
            '</div>' +
            (jeLink
              ? '<a class="gumb sporedni" href="' + esc(href) + '" target="_blank" rel="noopener">Otvori</a>'
              : '<a class="gumb" href="' + esc(href) + '" download>Preuzmi</a>') +
            '</li>';
        });
        html += '</ul>';
      }
      html += '</section>';
    });
    cilj.innerHTML = html;
  }
})();

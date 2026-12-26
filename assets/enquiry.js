/* Website enquiry form.
   Sends enquiries straight to the STHI Group inbox through Web3Forms (web3forms.com).
   Until an access key is filled in below, it falls back to opening the visitor's email app. */
(function () {
  var WEB3FORMS_KEY = '29ecf255-ec78-4b0f-9761-d8d1a180d43f';               // paste the Web3Forms access key here
  var CONTACT_EMAIL = 'info@sthigroup.co.za';

  document.querySelectorAll('form[data-enquiry]').forEach(function (form) {
    var status = form.querySelector('.form-status');
    var button = form.querySelector('button[type="submit"]');
    var company = form.getAttribute('data-enquiry');

    function show(msg, ok) {
      status.textContent = msg;
      status.className = 'form-status ' + (ok ? 'ok' : 'err');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements;
      var subject = company + ' website enquiry: ' + f.interest.value;

      if (!WEB3FORMS_KEY) {
        var body = 'Name: ' + f.name.value + '\nCompany: ' + f.company.value + '\nEmail: ' + f.email.value +
                   '\nPhone: ' + f.phone.value + '\nInterested in: ' + f.interest.value + '\n\n' + f.message.value;
        location.href = 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
        return;
      }

      if (f.botcheck && f.botcheck.checked) return;   // spam trap
      button.disabled = true;
      show('Sending…', true);
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: subject,
          from_name: company + ' website',
          replyto: f.email.value,
          'Full name': f.name.value,
          'Company / organisation': f.company.value,
          'Email': f.email.value,
          'Phone': f.phone.value,
          'Interested in': f.interest.value,
          'Message': f.message.value
        })
      })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (d.success) { form.reset(); show('Thank you, your enquiry has been sent. We will get back to you soon.', true); }
          else { throw new Error(d.message); }
        })
        .catch(function () {
          show('Sorry, your enquiry could not be sent. Please call 076 021 8652, WhatsApp us, or email ' + CONTACT_EMAIL + '.', false);
        })
        .finally(function () { button.disabled = false; });
    });
  });
})();

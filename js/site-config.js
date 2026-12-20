/* TERMOCOOL — runtime configuration. Empty values are ignored. */
window.TERMOCOOL_CONFIG = {
  tracking: {
    gtmId: '',                         // Google Tag Manager (not used yet)
    ga4Id: '',                         // GA4 Measurement ID (not created yet)
    googleAdsId: 'AW-16912902595',     // Google Ads account tag
    adsConversionLabels: {
      phone_click: 'AW-16912902595/bGARCJz4-NAdEMPT2YA_',   // "Интерактивные номера телефонов 13"
      form_submit: 'AW-16912902595/jbCRCOnn79AdEMPT2YA_'    // "Отправка формы для потенциальных клиентов"
    }
  },
  form: {
    endpoint: 'https://api.web3forms.com/submit',
    format: 'json',
    extraFields: {
      access_key: '40be2886-c792-4469-857a-61b320a04863',
      subject: 'New service request — TERMOCOOL website',
      from_name: 'TERMOCOOL Website'
    }
  }
};

import { site } from '../config/site.js'

const contactLine = `${site.operator}, ${site.address}. Email: ${site.email}`

export const policies = {
  privacy: {
    title: 'Privacy notice',
    intro: `This notice explains what ${site.name} collects, why, and the choices you have under the Digital Personal Data Protection Act, 2023.`,
    sections: [
      {
        heading: 'What we collect and why',
        list: [
          'Name, email address, Google account ID and Google profile photo: to create your account, sign you in and show who is signed in.',
          'Date of birth, gender, category, disability and ex-serviceman status, home state and district: to check age, reservation and location rules.',
          'Completed qualifications: to check qualification rules.',
          'WhatsApp number: to verify it and send the alerts you asked for.',
          'Alert delivery status and server logs: to fix failures and protect the service.',
        ],
      },
      { heading: 'Consent', text: ['We use your profile only after you agree. Email and WhatsApp alerts each need separate consent, and you can accept one without the other.'] },
      {
        heading: 'Who processes your data',
        text: ['We do not sell your data. These providers process it only to run the service: Google (sign-in and fonts), Meta (WhatsApp messages), Amazon Web Services (email) and our hosting provider. Some may process data outside India.'],
      },
      { heading: 'How long we keep it', text: ['We keep your profile while your account is open. When you delete your account, we erase your data, except records the law requires us to keep.'] },
      {
        heading: 'Your rights',
        text: ['You can ask to see, correct or erase your data, withdraw consent, or nominate someone to act for you. Until these controls are in your account, email us.', `Contact: ${contactLine}`],
      },
      { heading: 'Complaints', text: ['Write to us first. We aim to reply within 7 days and will resolve complaints within 90 days. If you are not satisfied, you may complain to the Data Protection Board of India.'] },
      { heading: 'Age limit', text: ['The service is only for people aged 18 or over.'] },
      { heading: 'Security', text: ['We limit who can access your data and encrypt it in transit. If a data breach affects you, we will tell you and the Data Protection Board.'] },
      { heading: 'Cookies', text: ['We use only the cookies needed to keep you signed in. We do not use advertising or tracking cookies.'] },
    ],
  },
  terms: {
    title: 'Terms of use',
    intro: `By using ${site.name}, you agree to these terms.`,
    sections: [
      { heading: 'The service', text: ['We tell you about government job openings that appear to match your profile. We do not recruit, accept applications or guarantee selection.'] },
      { heading: 'Your responsibility', text: ['Give accurate details. Before applying or paying any fee, confirm eligibility, dates and fees in the official notification.'] },
      { heading: 'Acceptable use', text: ['Do not misuse the service, access other accounts, scrape data or disrupt the site.'] },
      { heading: 'Liability', text: ['Information may contain errors or change without notice. To the extent the law allows, we are not liable for losses from relying on it.'] },
      { heading: 'Changes and law', text: ['We will post changes on this page. These terms are governed by the laws of India.'] },
    ],
  },
  disclaimer: {
    title: 'Disclaimer',
    intro: `${site.name} is a private service. It is not a government website and is not linked to or endorsed by any government body.`,
    sections: [
      { heading: 'Check the official source', text: ['Every job alert links to an official notification. If our summary differs from it, the official notification is correct.'] },
      { heading: 'No fees to us for applying', text: ['Application fees are paid only on the recruiting body’s official portal. Do not send money to anyone claiming to apply on our behalf.'] },
    ],
  },
  contact: {
    title: 'Contact and grievances',
    intro: 'Questions, corrections, data requests and complaints all reach us here.',
    sections: [
      { heading: 'Grievance contact', text: [contactLine] },
      { heading: 'To delete your account', text: ['Email us from the address you registered with, with the subject “Delete my account”.'] },
    ],
  },
}

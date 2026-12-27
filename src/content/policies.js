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
          'Name, email address, Google account ID and the address of your Google profile photo: to create your account, sign you in and show who is signed in. Google gives us these when you sign in.',
          'Date of birth, gender, category, disability and ex-serviceman status, home state and completed qualifications: to check the age, reservation, location and qualification rules of each job, and to show your application fee.',
          'District: to complete your profile. We do not use it to match jobs.',
          'The jobs you mark as applied: to keep your list up to date.',
          'Your consents, with the notice version and the times you gave and withdrew them: to show what you agreed to.',
          'Your internet address when you sign in: to stop too many sign-in tries. It is held in memory for a short time and not saved in our database.',
        ],
      },
      {
        heading: 'Age',
        text: ['This service is only for people who are 18 or older. You must confirm this before you sign in. If the date of birth in a new profile shows that you are under 18, we delete the account.'],
      },
      {
        heading: 'Consent and how to withdraw it',
        text: [
          'We match you with jobs only after you agree. The consent box is never ticked for you.',
          'To withdraw, sign in, open “Edit profile” and press “Withdraw consent”. We then stop matching you with jobs and delete your profile and applied marks. Your account and the record of your consents stay until you delete the account.',
        ],
      },
      {
        heading: 'Who can see your data',
        text: [
          'Our admins can see your name, email address, account status, gender, category, home state, district and highest qualification. We record each time an admin opens the list of students.',
          'We do not sell your data. Google handles the sign-in and provides the fonts on this website, so your browser contacts Google. Our hosting provider stores the data for us. Some of this may happen outside India.',
          'The official websites we link to have their own privacy rules. We do not send them your data.',
        ],
      },
      {
        heading: 'Cookies',
        text: ['We use one cookie to keep you signed in. Your browser also remembers your choice of light or dark mode. We use no advertising or tracking cookies.'],
      },
      {
        heading: 'How long we keep it',
        text: ['We keep your data while your account is open. When you delete your account, we delete your account, profile, consents and applied marks from our database, except anything the law requires us to keep. Encrypted backups can still hold them for up to 14 days.'],
      },
      {
        heading: 'Your rights',
        list: [
          'See and download your data: open “My data”.',
          'Correct your data: open “Edit profile”. Your name, email and photo come from Google and are updated when you sign in.',
          'Delete your account: open “My data” and press “Delete my account”.',
          'Choose another person to use these rights for you if you die or cannot act yourself: email us as explained on the contact page.',
        ],
      },
      {
        heading: 'Questions and complaints',
        text: [
          `Write to us first: ${contactLine}. We will answer within 90 days.`,
          'If you are not satisfied with our answer, you can complain to the Data Protection Board of India.',
        ],
      },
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
      { heading: 'Check the official source', text: ['Every job links to the official website. If our summary differs from it, the official notification is correct.'] },
      { heading: 'No fees to us for applying', text: ['Application fees are paid only on the recruiting body’s official portal. Do not send money to anyone claiming to apply on our behalf.'] },
    ],
  },
  contact: {
    title: 'Contact and grievances',
    intro: 'Questions, corrections, data requests and complaints all reach us here.',
    sections: [
      { heading: 'Grievance contact', text: [contactLine] },
      { heading: 'To see, correct or delete your data', text: ['Sign in and open “My data” or “Edit profile”. If you cannot sign in, email us from the address you registered with.'] },
      { heading: 'To nominate another person', text: ['Email us from the address you registered with, with the subject “Nominate a person”. Give the name and contact details of the person who may act for you if you die or cannot act yourself. Tell them before you share their details.'] },
      { heading: 'Data Protection Board', text: ['If you are not satisfied with our answer about your personal data, you can complain to the Data Protection Board of India.'] },
    ],
  },
}

import brave from '../assets/logo-brave.png';
import circle from '../assets/logo-circle.png';
import discord from '../assets/logo-discord.png';
import google from '../assets/logo-google.png';
import jump from '../assets/logo-jump.png';
import lollapalooza from '../assets/logo-lollapalooza.png';
import magicEden from '../assets/logo-magic-eden.png';

export const NAV = [
  { label: 'AI Banking', href: '#top' },
  {
    label: 'Payments',
    href: '#suite',
    children: [
      { label: 'Payment infrastructure', href: '#suite' },
      { label: 'Developer APIs', href: '#developers' },
    ],
  },
  {
    label: 'Payouts',
    href: '#suite',
    children: [
      { label: 'Bulk payouts', href: '#suite' },
      { label: 'Why UzOFin', href: '#why' },
    ],
  },
  { label: 'Support', href: '#support' },
];

export const PARTNERS = [
  { name: 'Brave', src: brave, slot: 113.4, w: 113.36, h: 37.19, x: 0, y: 0 },
  { name: 'Circle', src: circle, slot: 141, w: 141, h: 37, x: 0, y: 0 },
  { name: 'Discord', src: discord, slot: 115, w: 124, h: 24, x: -4, y: 7 },
  { name: 'Google', src: google, slot: 114, w: 96, h: 44, x: 9, y: -3 },
  { name: 'Jump', src: jump, slot: 114, w: 99, h: 31, x: 7.2, y: 3 },
  { name: 'Lollapalooza', src: lollapalooza, slot: 115, w: 105.23, h: 22, x: 5.19, y: 8.4 },
  { name: 'Magic Eden', src: magicEden, slot: 157, w: 157, h: 27, x: 0, y: 6 },
];

export const STATS = [
  { id: 'monthly', value: 11.5, decimals: 1, suffix: 'M+', label: 'Transactions processed monthly' },
  { id: 'uptime', value: 99.9, decimals: 1, suffix: '%', label: 'Platform uptime and reliability' },
  { id: 'faster', value: 70, decimals: 0, suffix: '%', note: 'Faster', label: 'Merchant onboarding with AI automation' },
];

export const SUITE = [
  [
    {
      id: 'ai-banking', title: 'AI Banking', accent: '#1fcff1', value: 3969, label: 'Transactions per second', dot: true,
      text: 'Smart, automated digital banking for businesses. Instant onboarding, intelligent insights, and real-time account operations.',
    },
    {
      id: 'payouts', title: 'Payouts', accent: '#9945ff', value: 163077581394, label: 'Total transactions', dot: true,
      text: 'Bulk, automated payouts built for high-volume businesses.\nReliable, trackable, and lightning-fast disbursements.',
    },
  ],
  [
    {
      id: 'payments', title: 'Payments', accent: '#ffd512', value: 1675, label: 'Validator nodes', dot: true,
      text: 'Fast, secure, and scalable payment infrastructure.\nSend and receive money globally with ease.',
    },
    {
      id: 'merchant', title: 'Merchant Onboarding', accent: '#19fb9b', value: 100, suffix: '%', label: 'On-time merchant Onboard',
      text: 'Frictionless onboarding for merchants at any scale. Automated KYC, verification, and risk assessments—done in minutes.',
    },
  ],
];

const F = {
  dashboard: ['Unified Dashboard', 'Manage banking, payments, and merchants in one place.'],
  decisions: ['AI-Driven Decisions', 'Automate approvals, verification, and financial operations.'],
  options: ['Multiple Pay Options', 'Give your customers the flexibility to pay with various payment options'],
  automation: ['Automation At Its Finest', 'Automate your entire payment process from authorization to settlement.'],
  pricing: ['Transparent Pricing', 'The flexibility to pay with various payment options like cards, wallets, etc.'],
  gateway: ['AI Payment Gateway', 'Make your customer checkout smooth, secure, and automatic with UzOFin'],
  encryption: ['Stand With Security', 'Encrypts your customer data and protects your business payments.'],
  apis: ['Developer-Friendly APIs', 'Build, integrate, and launch faster.'],
  security: ['Enterprise-Grade Security', 'Bank-level encryption and compliance.'],
  scale: ['Scalable Infrastructure', 'Designed for startups to enterprises.'],
};

export const FEATURE_ROWS = [
  { offset: 92.3, items: [F.dashboard, F.decisions, F.dashboard, F.options, F.automation, F.pricing, F.gateway] },
  { offset: 431.4, reverse: true, items: [F.pricing, F.apis, F.security, F.apis, F.encryption, F.gateway, F.options, F.automation] },
  { offset: 73.7, items: [F.decisions, F.scale, F.security, F.apis, F.dashboard, F.gateway, F.pricing] },
];

const LOREM =
  'Lorem ipsum is a dummy or placeholder text commonly used in graphic design, publishing, and web development. Its purpose is to permit a page layout to be designed.';

export const SUPPORT_CARDS = [
  'Scalability & Integration',
  'Step-by-step guide',
  'SaaS based solution',
  'Modern & clean design',
  'Easy to customize',
].map((title) => ({ title, text: LOREM }));

export const FOOTER_LINKS = [
  { title: 'Products', links: ['AI Banking', 'Payment', 'Payout', 'Merchant Onboarding', 'FRM'] },
  { title: 'Company', links: ['About Us', 'Help Center', 'Contact'] },
  { title: 'Legal', links: ['Cookie Policy', 'Privacy Policy', 'Terms of Service'] },
];

export const SOCIALS = ['LinkedIn', 'X', 'Instagram', 'Facebook'];

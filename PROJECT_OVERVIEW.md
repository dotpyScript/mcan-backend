# MCAN Rivers State - Project Overview

## Project Summary

This is a **React + Vite** web application for **MCAN Rivers State** (Muslim Corpers Association of Nigeria, Rivers State Chapter). The site showcases the organization's mission, the MCAN Lodge Project, and provides donation and contact functionality.

**Project Name:** One Big Happy Family  
**Status:** Active Development  
**Framework:** React 18 + Vite + Tailwind CSS

---

## Tech Stack

### Frontend Technologies

- **React** (v18.2.0) - UI Framework
- **Vite** (v4.4.5) - Build tool & dev server
- **Tailwind CSS** (v3.3.3) - Utility-first CSS framework
- **Framer Motion** (v10.16.4) - Animation library
- **React Router DOM** (v6.18.0) - Client-side routing
- **React Icons** (v4.10.1) - Icon library (Font Awesome, etc.)
- **React Helmet** (v6.1.0) - SEO & meta tags management
- **EmailJS** (v4.4.1) - Email service integration
- **React Toastify** (v11.0.5) - Toast notifications
- **React CountUp** (v6.5.3) - Number animation component

### Build Tools

- **PostCSS** (v8.4.27) - CSS processing
- **Autoprefixer** (v10.4.14) - CSS vendor prefixes

### Development

- **Vite** runs on **port 3000** with auto-open enabled
- **Sourcemap** enabled for debugging

---

## Project Structure

```
mcan-main/
├── src/
│   ├── components/              # Reusable UI components
│   │   ├── About.jsx            # About section
│   │   ├── BristleBrush.jsx     # Brush animation effect
│   │   ├── CallToAction.jsx     # CTA with stats
│   │   ├── Contact.jsx          # Contact form
│   │   ├── CustomCursor.jsx     # Custom cursor effect
│   │   ├── Donate.jsx           # Donation component
│   │   ├── Events.jsx           # Events section
│   │   ├── Footer.jsx           # Footer
│   │   ├── Hero.jsx             # Hero banner
│   │   ├── Impact.jsx           # Project impact/lodge
│   │   ├── Membership.jsx       # Membership info
│   │   ├── Navbar.jsx           # Navigation bar
│   │   ├── News.jsx             # News section
│   │   ├── OptimizedImage.jsx   # Responsive image component
│   │   ├── ScrollToTop.jsx      # Scroll button
│   │   ├── SectionHeader.jsx    # Reusable section header
│   │   ├── SEO.jsx              # SEO/Meta tags component
│   │   ├── WhyitMatters.jsx     # Why MCAN matters section
│   │   └── ui/                  # UI component library
│   │       ├── Button.tsx
│   │       ├── Card.tsx
│   │       └── StatCard.tsx
│   ├── pages/                   # Full page components
│   │   ├── Home.jsx             # Homepage (main page)
│   │   ├── AboutPage.jsx        # About page
│   │   ├── ContactPage.jsx      # Contact page
│   │   ├── DonationPage.jsx     # Donation page
│   │   ├── EventPage.jsx        # Events page
│   │   └── News.jsx             # News page
│   ├── utils/
│   │   └── ScrollToTop.jsx      # Scroll utility
│   ├── assets/                  # Images and media
│   ├── App.jsx                  # Main app component
│   ├── index.css                # Global styles
│   ├── index.js                 # Entry point
│   └── main.jsx                 # React DOM render
├── public/                      # Static assets
│   ├── index.html
│   ├── manifest.json            # PWA manifest
│   ├── service-worker.js        # Service worker
│   ├── sitemap.xml
│   ├── robots.txt
│   ├── about_img/
│   ├── event_img/
│   ├── impact_img/
│   ├── news_img/
│   └── images/
├── index.html                   # HTML entry point
├── package.json                 # Dependencies & scripts
├── vite.config.js               # Vite configuration
├── tailwind.config.js           # Tailwind CSS config
├── postcss.config.js            # PostCSS config
├── BACKEND_PAYMENT_SETUP.js     # Backend payment setup guide
└── .gitignore                   # Git ignore rules
```

---

## Key Pages & Features

### 1. **Home Page** (`src/pages/Home.jsx`)

Main landing page composed of multiple sections:

- Hero banner with call-to-action
- About MCAN section
- Impact/Lodge Project showcase
- Why MCAN matters
- Call-to-action with statistics
- Contact form

**Disabled Features (commented out):**

- Membership section
- Events section
- News section

### 2. **Donation Page** (`src/pages/DonationPage.jsx` / Component: `src/components/Donate.jsx`)

**Features:**

- Two payment methods: Bank Transfer & Paystack (online payment)
- Bank details display with copy-to-clipboard functionality
- Responsive forms for both payment methods
- Form validation (email, amount)
- Paystack integration for online payments
- Payment verification backend support
- Success notifications
- **Currently being updated for responsive side-by-side layout**

**Bank Account Details:**

- Bank: Jaiz Bank
- Account: 0009366949
- Name: MCAN Lodge Project

### 3. **About Page** (`src/pages/AboutPage.jsx`)

Details about MCAN Rivers State:

- Mission statement
- Vision statement
- Lodge Project goals
- Organization values (Ukhuwah, Khidmah, Ilm, Akhlaq)

### 4. **Contact Page** (`src/pages/ContactPage.jsx`)

Contact functionality with:

- Contact form (EmailJS integration)
- Organization contact info
- Location in Rivers State, Nigeria
- Phone: +2348039316335
- Email: mcanriversstate@gmail.com

### 5. **Events Page** (Currently disabled)

Manages upcoming and past events

### 6. **News Page** (Currently disabled)

News articles and updates

---

## Routing Configuration

**Active Routes:**

```
/              → Home page
/donate        → Donation page
```

**Disabled Routes (commented out in App.jsx):**

```
/about         → About page
/events        → Events page
/news          → News page
/news/:articleId → Individual news article
/contact       → Contact page
```

---

## The MCAN Lodge Project

**Project Goal:** Build a dedicated lodge to provide:

- Safe, affordable accommodation for Muslim students
- Space for learning and dawah (Islamic education)
- Mentoring and counseling center
- Welfare support hub
- Empowerment programs

**Mission:** "To establish a strong brotherhood of Muslim Corps members, providing a platform for spiritual devotion, societal reformation, and national development."

**Vision:** "To be the leading Islamic organization that produces God-fearing, patriotic, and productive leaders who will positively impact the Ummah and the Nation at large."

---

## SEO & Features

### SEO Implementation

- **React Helmet** for meta tags, titles, and descriptions
- Structured data (Schema.org) for:
  - Organization information
  - Donate action
  - Contact page
- Open Graph tags for social sharing
- Dynamic title generation per page

### Accessibility & User Experience

- Custom cursor component
- Smooth scroll effects
- Animation effects via Framer Motion
- Responsive design (mobile, tablet, desktop)
- Image optimization component
- Toast notifications
- Loading states

### PWA Features

- Service worker for offline support
- Web manifest for installability
- Sitemap and robots.txt

---

## Component Highlights

### Donate Component (`donate.jsx`)

**Status:** Recently Updated for Responsive Layout

- Bank Transfer Tab: Side-by-side card & form on desktop, stacked on mobile
- Paystack Tab: Online payment form
- Error handling & validation
- Copy-to-clipboard for account number
- Success messaging

**Recent Changes:**

- Flex layout converted to responsive: `flex flex-col lg:flex-row`
- Equal width split on large screens: `lg:w-1/2`
- Height management with `h-full` and `items-stretch`
- Better mobile spacing with responsive gap values

### SEO Component

Centralized SEO management for all pages with support for:

- Custom titles and descriptions
- Keywords
- Structured data (JSON-LD)
- Open Graph tags
- Social media previews

### Contact Component

EmailJS integration for form submissions:

- Name, email, subject, message fields
- Toast notifications for success/error
- Background form processing

---

## Environment Variables

The project uses:

- `REACT_APP_PAYSTACK_PUBLIC_KEY` - Paystack payment gateway key
- `REACT_APP_BACKEND_URL` - Backend API URL for payment verification

---

## Scripts

### Available Commands

```bash
npm run dev       # Start development server on port 3000
npm run build     # Build for production (dist folder)
npm run preview   # Preview production build locally
```

---

## Key Files to Understand

1. **src/App.jsx** - Main router & app structure
2. **src/components/Donate.jsx** - Payment integration (currently being improved)
3. **src/components/SEO.jsx** - SEO management
4. **src/components/Navbar.jsx** - Navigation
5. **src/components/Footer.jsx** - Footer with links
6. **src/pages/Home.jsx** - Homepage orchestration
7. **vite.config.js** - Vite configuration
8. **tailwind.config.js** - Tailwind theme config

---

## Current Development Status

### Completed Features

✅ Responsive homepage with multiple sections  
✅ Donation page with bank transfer & Paystack integration  
✅ About page with mission/vision  
✅ Contact form with EmailJS  
✅ SEO optimization  
✅ PWA support  
✅ Custom animations & effects

### In Progress

🔄 **Donate component redesign** - Making bank transfer form responsive alongside card display

### Disabled/TODO

⏳ Events management  
⏳ News section  
⏳ Membership section  
⏳ Enhanced analytics

---

## Deployment Considerations

- Built with Vite (optimized production bundles)
- Service worker for offline capability
- Sourcemaps enabled for debugging
- Responsive design for all devices
- SEO-friendly structure
- Recommended: Deploy on Vercel, Netlify, or similar

---

## Notes

- The site is themed around supporting **Muslim Corpers** in **Rivers State, Nigeria**
- Focus on the **Lodge Project** as the main fundraising initiative
- Community-driven organization with emphasis on education, mentorship, and welfare
- Uses modern React patterns with hooks and functional components
- Styled primarily with Tailwind CSS utility classes

---

**Last Updated:** February 3, 2026  
**Repository:** c:\Users\HP\Documents\programs\mcan-main

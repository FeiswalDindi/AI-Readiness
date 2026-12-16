import { createRouter, createWebHistory } from 'vue-router';

// --- IMPORT VIEWS ---
import HomeView from './views/HomeView.vue';
import DashboardView from './views/DashboardView.vue';
import ContactView from './views/ContactView.vue';
import AboutView from './views/AboutView.vue'; 
import CareersView from './views/CareersView.vue';
import InsightsView from './views/InsightsView.vue';
import AdminDashboardView from './views/AdminDashboardView.vue';
import FocusAreaView from './views/FocusAreaView.vue';

const SITE_URL = 'https://ai-readiness-ruby.vercel.app';
const DEFAULT_TITLE = 'AI Readiness Project';
const DEFAULT_DESC = 'Measuring the impact of AI in educational institutions and rapidly evolving labor markets across East Africa.';

const routes = [
    { 
        path: '/focus/:area', 
        name: 'focus',
        component: FocusAreaView,
        meta: { 
            title: 'Project Focus | AI Readiness Project',
            description: 'Explore our core research pillars: Job Market Analysis, Curriculum Development, and AI Tool Adoption across East Africa.'
        }
    },
    { 
        path: '/', 
        name: 'home',
        component: HomeView,
        meta: { 
            title: 'AI Readiness Project | AI Readiness in Education',
            description: DEFAULT_DESC
        } 
    },
    { 
        path: '/about', 
        name: 'about',
        component: AboutView,
        meta: { 
            title: 'About Research | AI Readiness Project',
            description: 'Learn about the AI Readiness Project context, key research areas, and the research team studying AI in East African higher education.'
        }
    },
    { 
        path: '/contact', 
        name: 'contact',
        component: ContactView,
        meta: { 
            title: 'Contact Us | AI Readiness Project',
            description: 'Connect with the AI Readiness Project team to collaborate on research, curriculum impacts, or institutional partnerships.'
        }
    },
    { 
        path: '/careers', 
        name: 'careers',
        component: CareersView,
        meta: { 
            title: 'Research Assistants | AI Readiness Project',
            description: 'Join the AI Readiness Project as a student researcher, data analyst, or field coordinator.'
        }
    },
    { 
        path: '/partners', 
        name: 'partners',
        component: CareersView, 
        meta: { 
            title: 'Partner With Us | AI Readiness Project',
            description: 'Partner with the AI Readiness Project as a university administrator or policymaker to integrate AI readiness insights.'
        }
    },
    { 
        path: '/insights', 
        name: 'insights',
        component: InsightsView,
        meta: { 
            title: 'Research Findings | AI Readiness Project',
            description: 'Curated updates and market intelligence on AI, education policy, technology, and labor market trends across East Africa.'
        }
    },
    { 
        path: '/admin', 
        name: 'admin', 
        component: AdminDashboardView,
        meta: { 
            title: 'Administration | AI Readiness Project',
            description: 'AI Readiness Project management console.'
        }
    },
    { 
        path: '/dashboard', 
        name: 'dashboard',
        component: DashboardView,
        meta: { 
            title: 'My Dashboard | AI Readiness Project',
            description: 'Participant portal for tracking AI Readiness Project surveys and research updates.'
        }
    },
    {
        path: '/services/:pathMatch(.*)*',
        redirect: '/focus/job-market'
    }
];

const router = createRouter({
    history: createWebHistory(),
    routes,
    // --- 1. SINGLE SOURCE OF TRUTH FOR SCROLLING ---
    scrollBehavior(to, from, savedPosition) {
        if (savedPosition) {
            return savedPosition; // Use browser back button position
        } else if (to.hash) {
            return { el: to.hash, behavior: 'smooth' };
        } else {
            return { top: 0, behavior: 'smooth' }; // Scroll to top smoothly
        }
    }
});

// --- 2. Dynamic Title & Social Metadata Updater ---
const setMetaTag = (selector, attrName, attrValue, content) => {
    let el = document.querySelector(selector);
    if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attrName, attrValue);
        document.head.appendChild(el);
    }
    el.setAttribute('content', content);
};

router.afterEach((to) => {
    const title = to.meta.title || DEFAULT_TITLE;
    const description = to.meta.description || DEFAULT_DESC;
    const fullUrl = `${SITE_URL}${to.path === '/' ? '/' : to.path}`;

    document.title = title;
    setMetaTag('meta[name="title"]', 'name', 'title', title);
    setMetaTag('meta[name="description"]', 'name', 'description', description);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', fullUrl);
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    setMetaTag('meta[name="twitter:url"]', 'name', 'twitter:url', fullUrl);

    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
        canonical.setAttribute('href', fullUrl);
    }
});

export default router;

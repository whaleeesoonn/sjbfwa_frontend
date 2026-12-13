<script setup>
import {
  ArrowRight,
  LogIn,
  X,
  Target,
  Handshake,
  MapPin,
  Mail,
  Facebook,
  Phone,
} from 'lucide-vue-next'
</script>

<template>
  <div class="sjbfwa-page">
    <!-- NAV -->
    <nav class="nav" :class="{ scrolled: isScrolled }">
      <div class="brand">
        <div class="logo">
          <img src="../assets/logonew-removebg-preview.png" class="sj-logo" alt="SJBFWA logo" />
        </div>
        <div class="brand-copy">
          <strong>SJBFWA</strong>
          <small>San Juan Babay Fisherfolk &amp; Workers Association</small>
        </div>
      </div>

      <div class="navlinks">
        <a href="#home">Home</a>
        <a href="#vision-mission">Vision/Mission</a>
        <a href="#gov-org">Partner Agencies</a>
        <a href="#activities">Activities</a>
        <a href="#footer">Contact Us</a>
        <button class="btn btn-primary" @click="openLogin('user')">
          <LogIn :size="16" aria-hidden="true" />
          Member Login
        </button>
      </div>

      <button
        class="hamburger"
        :class="{ open: mobileMenuOpen }"
        @click="mobileMenuOpen = !mobileMenuOpen"
        aria-label="Toggle navigation menu"
        :aria-expanded="mobileMenuOpen"
        aria-controls="mobile-navigation"
      >
        <span></span><span></span><span></span>
      </button>
    </nav>

    <!-- MOBILE MENU -->
    <transition name="mobile-slide">
      <div
        v-if="mobileMenuOpen"
        id="mobile-navigation"
        class="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
      >
        <div class="mobile-menu-head">
          <strong>Navigation</strong>
          <button class="mobile-close" @click="mobileMenuOpen = false" aria-label="Close menu">
            <X :size="18" aria-hidden="true" />
          </button>
        </div>
        <a href="#home" @click="mobileMenuOpen = false">Home</a>
        <a href="#vision-mission" @click="mobileMenuOpen = false">Vision/Mission</a>
        <a href="#gov-org" @click="mobileMenuOpen = false">Partner Agencies</a>
        <a href="#activities" @click="mobileMenuOpen = false">Activities</a>
        <a href="#footer" @click="mobileMenuOpen = false">Contact Us</a>
        <div class="mobile-login-row">
          <button class="btn btn-primary mobile-login-btn" @click="openLogin('user')">
            <LogIn :size="16" aria-hidden="true" />
            Member Login
          </button>
        </div>
      </div>
    </transition>
    <transition name="fade">
      <div v-if="mobileMenuOpen" class="mobile-overlay" @click="mobileMenuOpen = false"></div>
    </transition>

    <!-- LOGIN MODAL -->
    <LoginForm
      v-if="activeLogin"
      :role="activeLogin"
      @close="activeLogin = null"
      @success="onLoginSuccess"
    />

    <!-- HOME / HERO -->
    <section id="home" class="hero">
      <div class="hero-inner">
        <div class="hero-text reveal reveal-left in-view">
          <div class="eyebrow">Community-Based Organization</div>
          <h1>San Juan Babay<br />Fisherfolk &amp; Workers<br />Association</h1>
          <p>{{ intro.tagline }}</p>
          <div class="hero-actions">
            <a href="#intro" class="btn btn-primary">
              Learn More
              <ArrowRight :size="17" aria-hidden="true" />
            </a>
            <button class="btn btn-outline" @click="openLogin('user')">
              <LogIn :size="17" aria-hidden="true" />
              Member Login
            </button>
          </div>
        </div>

        <div class="hero-media reveal reveal-right in-view">
          <div class="blob hover-move">
            <img
              src="../assets/tanon.jpg"
              alt="San Juan Babay fisherfolk community"
              loading="eager"
              decoding="async"
            />
          </div>
          <div class="dot dot1" aria-hidden="true"></div>
          <div class="dot dot2" aria-hidden="true"></div>
        </div>
      </div>
    </section>

    <!-- INTRODUCTION -->
    <section id="intro" class="intro">
      <div class="wrap intro-grid">
        <div class="txt reveal reveal-left">
          <div class="eyebrow">Who We Are</div>
          <h2>About Our Association</h2>
          <p v-for="(paragraph, index) in intro.paragraphs" :key="index">{{ paragraph }}</p>

          <div class="stat-row">
            <div
              class="stat hover-move"
              v-for="(stat, index) in intro.stats"
              :key="stat.label"
              :style="{ transitionDelay: index * 80 + 'ms' }"
            >
              <b>{{ stat.value }}</b>
              <span>{{ stat.label }}</span>
            </div>
          </div>
        </div>

        <div class="imgbox reveal reveal-right">
          <img
            src="../assets/sjb.jpg"
            alt="San Juan Babay Fisherfolk &amp; Workers Association members"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>
    </section>

    <!-- VISION / MISSION -->
    <section id="vision-mission">
      <div class="wrap">
        <div class="section-head">
          <div class="eyebrow">Our Direction</div>
          <h2>Vision &amp; Mission</h2>
          <p>What drives the San Juan Babay Fisherfolks/Workers Association forward.</p>
        </div>

        <div class="vm-grid">
          <article class="vm-card reveal reveal-up hover-move">
            <div class="tag"><Target :size="24" :stroke-width="1.9" aria-hidden="true" /></div>
            <h3>Vision</h3>
            <p>{{ vision }}</p>
          </article>

          <article class="vm-card gold reveal reveal-up hover-move" style="transition-delay: 120ms">
            <div class="tag"><Handshake :size="24" :stroke-width="1.9" aria-hidden="true" /></div>
            <h3>Mission</h3>
            <p>{{ mission }}</p>
          </article>
        </div>
      </div>
    </section>

    <!-- GOVERNMENT ORGANIZATIONS -->
    <section id="gov-org" class="gov">
      <div class="wrap">
        <div class="section-head">
          <div class="eyebrow">Our Partners</div>
          <h2>Government Organizations We Belong To</h2>
          <p>Agencies and programs that support and recognize our association.</p>
        </div>

        <div class="gov-grid">
          <article
            class="gov-card reveal reveal-up hover-move"
            v-for="(organization, index) in govOrgs"
            :key="organization.name"
            :style="{ transitionDelay: index * 80 + 'ms' }"
          >
            <div class="mark">
              <img
                :src="organization.logo"
                :alt="`${organization.abbr} logo`"
                loading="lazy"
                decoding="async"
              />
            </div>
            <h3>{{ organization.name }}</h3>
            <p>{{ organization.desc }}</p>
          </article>
        </div>
      </div>
    </section>

    <!-- ACTIVITIES -->
    <section id="activities">
      <div class="wrap">
        <div class="section-head">
          <div class="eyebrow">Community In Action</div>
          <h2>Our Activities</h2>
          <p>Programs and events organized for our members and community.</p>
        </div>

        <div class="act-grid">
          <article
            class="act-card reveal reveal-up hover-move"
            v-for="(activity, index) in activities"
            :key="activity.title"
            :style="{ transitionDelay: index * 80 + 'ms' }"
          >
            <div class="thumb">
              <component :is="activity.icon" :size="36" :stroke-width="1.7" aria-hidden="true" />
            </div>
            <div class="body">
              <div class="date">{{ activity.date }}</div>
              <h3>{{ activity.title }}</h3>
              <p>{{ activity.desc }}</p>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- FOOTER -->
    <footer id="footer">
      <div class="wrap foot-grid">
        <div>
          <div class="foot-brand">
            <div class="logo">
              <img src="../assets/logonew-removebg-preview.png" class="sj-logo" alt="SJBFWA logo" />
            </div>
            <span>SJBFWA</span>
          </div>
          <p>
            San Juan Babay Fisherfolks/Workers Association is a community-based organization
            uplifting the lives of local fisherfolk through unity, training, and shared resources.
          </p>
          <div class="social">
            <a href="#" title="Facebook" aria-label="Facebook" class="hover-move" @click.prevent>
              <Facebook :size="16" aria-hidden="true" />
            </a>
            <a href="#" title="Email" aria-label="Email" class="hover-move" @click.prevent>
              <Mail :size="16" aria-hidden="true" />
            </a>
            <a href="#" title="Phone" aria-label="Phone" class="hover-move" @click.prevent>
              <Phone :size="16" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div>
          <h4>Leadership</h4>
          <div class="pres-card">
            <div class="av">
              <img src="../assets/pres.jpg" :alt="`${president.name}, ${president.title}`" />
            </div>
            <div>
              <b>{{ president.name }}</b>
              <span>{{ president.title }}</span>
            </div>
          </div>
        </div>

        <div>
          <h4>Quick Links</h4>
          <ul>
            <li><a href="#home">Home</a></li>
            <li><a href="#vision-mission">Vision/Mission</a></li>
            <li><a href="#gov-org">Partner Agencies</a></li>
            <li><a href="#activities">Activities</a></li>
          </ul>
        </div>

        <div>
          <h4>Contact Us</h4>
          <div class="contact-row">
            <MapPin :size="16" aria-hidden="true" />
            <span>{{ contact.address }}</span>
          </div>
          <div class="contact-row">
            <Mail :size="16" aria-hidden="true" />
            <span>{{ contact.email }}</span>
          </div>
          <div class="contact-row">
            <Facebook :size="16" aria-hidden="true" />
            <span>{{ contact.fbpage }}</span>
          </div>
          <div class="contact-row">
            <Phone :size="16" aria-hidden="true" />
            <span>{{ contact.phone }}</span>
          </div>
        </div>
      </div>

      <div class="wrap bottom-bar">
        <span
          >&copy; {{ year }} San Juan Babay Fisherfolks/Workers Association. All rights
          reserved.</span
        >
        <span>San Juan Baybay</span>
      </div>
    </footer>
  </div>
</template>

<script>
import { markRaw } from 'vue'
import { Fish, Ship, HeartHandshake, BookOpen, Waves, Anchor } from 'lucide-vue-next'
import LoginForm from '../../layout/LoginForm.vue'
import { saveSession } from '../services/session'
import bfarLogo from '../assets/bfar.jpg'
import daLogo from '../assets/da.png'
import doleLogo from '../assets/dole.png'
import sccLogo from '../assets/scc.jpg'

export default {
  name: 'LandingPage',
  components: { LoginForm },
  data() {
    return {
      year: new Date().getFullYear(),
      activeLogin: null,
      mobileMenuOpen: false,
      isScrolled: false,
      intro: {
        tagline:
          'A community-based organization of fisherfolk and fishery workers in San Juan Baybay, Barangay 6, San Carlos City, Negros Occidental, united to protect our livelihood, our waters, and one another.',
        paragraphs: [
          'The San Juan Babay Fisherfolks/Workers Association (SJBFWA) was formed by local fisherfolk to bring together individuals and families who depend on fishing and related livelihoods for a better, more secure future.',
          'Through collective action, the association helps members access government support, fair markets, sustainable fishing practices, and skills training — while preserving the traditions and waters that sustain our barangay.',
        ],
        stats: [
          { value: '32', label: 'Registered Members' },
          { value: '8', label: 'Years Serving the Community' },
          { value: '3', label: 'Active Programs' },
        ],
      },
      vision:
        'A united, empowered, and self-reliant community of fisherfolk and fishery workers in San Juan Babay, thriving through sustainable fisheries and equal access to opportunities.',
      mission:
        'To organize, represent, and support fisherfolk and fishery workers of San Juan Babay by providing access to government programs, sustainable livelihood training, and a strong collective voice for our rights and welfare.',
      govOrgs: [
        {
          abbr: 'BFAR',
          name: 'Bureau of Fisheries and Aquatic Resources',
          desc: 'Provides technical support, fisherfolk registration (FishR), and sustainable fishing programs.',
          logo: bfarLogo,
        },
        {
          abbr: 'DA',
          name: 'Department of Agriculture',
          desc: 'Extends farmer and fisherfolk enterprise programs, financing, and market linkages.',
          logo: daLogo,
        },
        {
          abbr: 'DOLE',
          name: 'Department of Labor and Employment',
          desc: 'Supports fishery workers through livelihood assistance and skills programs.',
          logo: doleLogo,
        },
        {
          abbr: 'LGU',
          name: 'Local Government Unit of San Carlos City, Negros Occidental',
          desc: 'Provides local recognition, facilities, and coordination support.',
          logo: sccLogo,
        },
      ],
      activities: [
        {
          icon: markRaw(Fish),
          date: 'March 2026',
          title: 'Sustainable Fishing Seminar',
          desc: 'Training on responsible fishing methods and marine resource conservation for members.',
        },
        {
          icon: markRaw(Ship),
          date: 'May 2026',
          title: 'Boat & Gear Distribution',
          desc: 'Distribution of fishing boats and gear support in partnership with BFAR.',
        },
        {
          icon: markRaw(HeartHandshake),
          date: 'July 2026',
          title: 'Community Feeding & Relief',
          desc: 'Outreach program providing relief goods to member-families in need.',
        },
        {
          icon: markRaw(BookOpen),
          date: 'August 2026',
          title: 'Financial Literacy Workshop',
          desc: 'Basic budgeting and savings training for fisherfolk households.',
        },
        {
          icon: markRaw(Waves),
          date: 'September 2026',
          title: 'Coastal Clean-up Drive',
          desc: "Members and volunteers joined forces to clean the barangay's coastline.",
        },
        {
          icon: markRaw(Anchor),
          date: 'November 2026',
          title: 'Annual General Assembly',
          desc: 'Yearly gathering for elections, reports, and planning for the coming year.',
        },
      ],
      president: {
        name: 'Maria Sonia S. Gumilao',
        title: 'President, SJBFWA',
      },
      contact: {
        address: 'San Juan Baybay Barangay 6, San Carlos City, Negros Occidental, Philippines',
        email: 'sjbfwa@gmail.com',
        fbpage: 'facebook.com/SanJuanBabayFisherfolksWorkersAssociation',
        phone: '+63 970 742 3881',
      },
    }
  },
  methods: {
    openLogin(role) {
      this.mobileMenuOpen = false
      this.activeLogin = role
    },
    onLoginSuccess(data) {
      if (!saveSession(data)) {
        this.activeLogin = null
        return
      }
      this.$router.push('/dashboard')
    },
  },
  mounted() {
    this._onScroll = () => {
      this.isScrolled = window.scrollY > 12
    }
    window.addEventListener('scroll', this._onScroll, { passive: true })
    this._onScroll()

    this._revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view')
            this._revealObserver.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.15, rootMargin: '0px 0px -60px 0px' },
    )

    this.$el.querySelectorAll('.reveal').forEach((element) => this._revealObserver.observe(element))
  },
  beforeUnmount() {
    window.removeEventListener('scroll', this._onScroll)
    if (this._revealObserver) this._revealObserver.disconnect()
  },
}
</script>

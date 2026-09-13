<script setup>
import { User, UserCog } from 'lucide-vue-next';
</script>

<template>
<div class="sjbfwa-page">
  <!-- NAV -->
  <nav class="nav" :class="{scrolled: isScrolled}">
    <div class="brand">
      <div class="logo">
        <img src="../assets/logonew-removebg-preview.png" class="sj-logo" alt="Logo">
      </div>
      <span>SAN JUAN BABAY FISHERFOLKS/WORKERS ASSOCIATION</span>
    </div>

    <div class="navlinks">
      <a href="#home" >Home</a>
      <a href="#vision-mission">Vision/Mission</a>
      <a href="#gov-org">Partner Agencies</a>
      <a href="#activities">Activities</a>
      <a href="#footer">Contact Us</a>
      <div class="login-wrap">
        <button class="login-trigger" :class="{open: loginOpen}" @click="loginOpen = !loginOpen">
          Login <span class="chev">▾</span>
        </button>
        <div v-if="loginOpen" class="overlay-click" @click="loginOpen = false"></div>
        <div v-if="loginOpen" class="login-menu">
          <a href="#" class="member" @click.prevent="openLogin('user')">
            <div class="ic"><User/></div>
            <div class="lbl"><b>User Login</b><span>For registered members</span></div>
          </a>
          <a href="#" class="admin" @click.prevent="openLogin('admin')">
            <div class="ic"><UserCog/></div>
            <div class="lbl"><b>Admin Login</b><span>For officers &amp; staff</span></div>
          </a>
        </div>
      </div>
    </div>

    <!-- HAMBURGER (mobile) -->
    <button
      class="hamburger"
      :class="{open: mobileMenuOpen}"
      @click="mobileMenuOpen = !mobileMenuOpen"
      aria-label="Toggle menu"
    >
      <span></span><span></span><span></span>
    </button>
  </nav>

  <!-- MOBILE MENU -->
  <transition name="mobile-slide">
    <div v-if="mobileMenuOpen" class="mobile-menu">
      <a href="#home" @click="mobileMenuOpen = false">Home</a>
      <a href="#vision-mission" @click="mobileMenuOpen = false">Vision/Mission</a>
      <a href="#gov-org" @click="mobileMenuOpen = false">Partner Agencies</a>
      <a href="#activities" @click="mobileMenuOpen = false">Activities</a>
      <a href="#footer" @click="mobileMenuOpen = false">Contact Us</a>
      <div class="mobile-login-row">
        <a href="#" class="mobile-login-btn" @click.prevent="openLogin('user')"> <User /> User Login</a>
        <a href="#" class="mobile-login-btn admin" @click.prevent="openLogin('admin')"> <UserCog /> Admin Login</a>
      </div>
    </div>
  </transition>
  <div v-if="mobileMenuOpen" class="mobile-overlay" @click="mobileMenuOpen = false"></div>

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
        <div class="eyebrow"></div>
        <h1>SAN JUAN BABAY<br>FISHERFOLKS &amp; WORKERS<br>ASSOCIATION</h1>
        <p>{{ intro.tagline }}</p>
        <div class="hero-actions">
          <button  class="btn btn-outline hover-move"><a href="#intro" class="learn">Learn More</a></button>
        </div>
      </div>
      <div class="hero-media reveal reveal-right in-view">
        <div class="blob hover-move">
          <img src="https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=700&q=80" alt="Fisherfolk at work">
        </div>
        <div class="dot dot1"></div>
        <div class="dot dot2"></div>
      </div>
    </div>
  </section>

  <!-- INTRODUCTION -->
  <section id="intro" class="intro">
    <div class="wrap intro-grid">
      <div class="txt reveal reveal-left">
        <div class="eyebrow">Who We Are</div>
        <h2 style="font-size:30px;color:var(--green-900);margin-bottom:16px;">About Our Association</h2>
        <p v-for="(p,i) in intro.paragraphs" :key="i">{{ p }}</p>
        <div class="stat-row">
          <div class="stat hover-move" v-for="(s,i) in intro.stats" :key="s.label" :style="{transitionDelay: (i*80)+'ms'}">
            <b>{{ s.value }}</b>
            <span>{{ s.label }}</span>
          </div>
        </div>
      </div>
      <div class="imgbox reveal reveal-right">
        <img src="https://images.unsplash.com/photo-1519046904884-53103b34b206?w=700&q=80" alt="Fishing community">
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
        <div class="vm-card reveal reveal-up hover-move">
          <div class="tag">🎯</div>
          <h3>Vision</h3>
          <p>{{ vision }}</p>
        </div>
        <div class="vm-card gold reveal reveal-up hover-move" style="transition-delay:120ms">
          <div class="tag">🤝</div>
          <h3>Mission</h3>
          <p>{{ mission }}</p>
        </div>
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
        <div
          class="gov-card reveal reveal-up hover-move"
          v-for="(g,i) in govOrgs"
          :key="g.name"
          :style="{transitionDelay: (i*80)+'ms'}"
        >
          <div class="mark">{{ g.abbr }}</div>
          <h3>{{ g.name }}</h3>
          <p>{{ g.desc }}</p>
        </div>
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
        <div
          class="act-card reveal reveal-up hover-move"
          v-for="(a,i) in activities"
          :key="a.title"
          :style="{transitionDelay: (i*80)+'ms'}"
        >
          <div class="thumb">{{ a.icon }}</div>
          <div class="body">
            <div class="date">{{ a.date }}</div>
            <h3>{{ a.title }}</h3>
            <p>{{ a.desc }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- FOOTER -->
  <footer id="footer">
    <div class="wrap foot-grid">
      <div>
        <div class="foot-brand">
          <div class="logo">
           <img src="../assets/logonew-removebg-preview.png" class="sj-logo" alt="Logo">
          </div>
          <span>SJBFWA</span>
        </div>
        <p>San Juan Babay Fisherfolks/Workers Association is a community-based organization uplifting the lives of local fisherfolk through unity, training, and shared resources.</p>
        <div class="social">
          <a href="#" title="Facebook" class="hover-move">f</a>
          <a href="#" title="Email" class="hover-move">@</a>
          <a href="#" title="Phone" class="hover-move">☎</a>
        </div>
      </div>

      <div>
        <h4>Leadership</h4>
        <div class="pres-card">
          <div class="av"></div>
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
        <div class="contact-row">📍 <span>{{ contact.address }}</span></div>
        <div class="contact-row">✉ <span>{{ contact.email }}</span></div>
        <div class="contact-row">📘 <span>{{ contact.fbpage }}</span></div>
        <div class="contact-row">☎ <span>{{ contact.phone }}</span></div>
      </div>
    </div>

    <div class="wrap bottom-bar">
      <span>© {{ year }} San Juan Babay Fisherfolks/Workers Association. All rights reserved.</span>
      <span>San Juan Baybay</span>
    </div>
  </footer>
</div>
</template>

<script >
import LoginForm from '../../layout/LoginForm.vue';



export default {
  name: "App",
  components: { LoginForm },
  data(){
    return {
      year: new Date().getFullYear(),
      loginOpen: false,
      activeLogin: null,
      mobileMenuOpen: false,
      isScrolled: false,
      intro: {
        tagline: "A community-based organization of fisherfolk and fishery workers in San Juan Baybay, Barangay 6, San Carlos City, Negros Occidental, united to protect our livelihood, our waters, and one another.",
        paragraphs: [
          "The San Juan Babay Fisherfolks/Workers Association (SJBFWA) was formed by local fisherfolk to bring together individuals and families who depend on fishing and related livelihoods for a better, more secure future.",
          "Through collective action, the association helps members access government support, fair markets, sustainable fishing practices, and skills training — while preserving the traditions and waters that sustain our barangay."
        ],
        stats: [
          { value: "32", label: "Registered Members" },
          { value: "8", label: "Years Serving the Community" },
          { value: "3", label: "Active Programs" }
        ]
      },
      vision: "A united, empowered, and self-reliant community of fisherfolk and fishery workers in San Juan Babay, thriving through sustainable fisheries and equal access to opportunities.",
      mission: "To organize, represent, and support fisherfolk and fishery workers of San Juan Babay by providing access to government programs, sustainable livelihood training, and a strong collective voice for our rights and welfare.",
      govOrgs: [
        { abbr:"BFAR", name:"Bureau of Fisheries and Aquatic Resources", desc:"Provides technical support, fisherfolk registration (FishR), and sustainable fishing programs." },
        { abbr:"DA", name:"Department of Agriculture", desc:"Extends farmer and fisherfolk enterprise programs, financing, and market linkages." },
        { abbr:"DOLE", name:"Department of Labor and Employment", desc:"Supports fishery workers through livelihood assistance and skills programs." },
        { abbr:"LGU", name:"Local Government Unit of San Carlos City, Negros Occidental", desc:"Provides local recognition, facilities, and coordination support." },
      
      ],
      activities: [
        { icon:"🐟", date:"March 2026", title:"Sustainable Fishing Seminar", desc:"Training on responsible fishing methods and marine resource conservation for members." },
        { icon:"🛶", date:"May 2026", title:"Boat & Gear Distribution", desc:"Distribution of fishing boats and gear support in partnership with BFAR." },
        { icon:"🤲", date:"July 2026", title:"Community Feeding & Relief", desc:"Outreach program providing relief goods to member-families in need." },
        { icon:"📚", date:"August 2026", title:"Financial Literacy Workshop", desc:"Basic budgeting and savings training for fisherfolk households." },
        { icon:"🌊", date:"September 2026", title:"Coastal Clean-up Drive", desc:"Members and volunteers joined forces to clean the barangay's coastline." },
        { icon:"🎣", date:"November 2026", title:"Annual General Assembly", desc:"Yearly gathering for elections, reports, and planning for the coming year." }
      ],
      president: {
        name: "Maria Sonia S. Gumilao",
        title: "President, SJBFWA"
      },
      contact: {
        address: "San Juan Baybay Barangay 6, San Carlos City, Negros Occidental, Philippines",
        email: "sjbfwa@gmail.com",
        fbpage: "facebook.com/SanJuanBabayFisherfolksWorkersAssociation",
        phone: "+63 970 742 3881"
      }
    }
  },
  methods: {
    openLogin(role) {
      this.loginOpen = false;
      this.mobileMenuOpen = false;
      this.activeLogin = role;
    },
    onLoginSuccess(data) {
      // Persist a lightweight session (includes JWT token for admin)
      const session = {
        role: data.role,
        email: data.email,
        name: data.name || (data.role === 'admin' ? 'Admin Officer' : 'Member User'),
        access_token: data.access_token || null,
        loginAt: new Date().toISOString(),
      };
      localStorage.setItem('sjbfwa_session', JSON.stringify(session));
      this.$router.push('/dashboard');
    },
  },
  mounted(){
    // navbar shadow / compact state on scroll
    this._onScroll = () => {
      this.isScrolled = window.scrollY > 12;
    };
    window.addEventListener('scroll', this._onScroll, { passive: true });
    this._onScroll();

    // scroll-reveal: fade/slide elements into view as they enter the viewport
    this._revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          this._revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

    this.$el.querySelectorAll('.reveal').forEach(el => this._revealObserver.observe(el));
  },
  beforeUnmount(){
    window.removeEventListener('scroll', this._onScroll);
    if (this._revealObserver) this._revealObserver.disconnect();
  }
}
</script>



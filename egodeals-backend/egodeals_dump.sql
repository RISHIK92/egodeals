--
-- PostgreSQL database dump
--

-- Dumped from database version 17.5
-- Dumped by pg_dump version 17.5 (Homebrew)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: ListingStatus; Type: TYPE; Schema: public; Owner: egodeals_owner
--

CREATE TYPE public."ListingStatus" AS ENUM (
    'DRAFT',
    'PENDING_PAYMENT',
    'PENDING_APPROVAL',
    'APPROVED',
    'REJECTED',
    'ARCHIVED',
    'EXPIRED'
);


ALTER TYPE public."ListingStatus" OWNER TO egodeals_owner;

--
-- Name: ListingTier; Type: TYPE; Schema: public; Owner: egodeals_owner
--

CREATE TYPE public."ListingTier" AS ENUM (
    'FREE',
    'PREMIUM',
    'PREMIUM_PLUS'
);


ALTER TYPE public."ListingTier" OWNER TO egodeals_owner;

--
-- Name: ListingType; Type: TYPE; Schema: public; Owner: egodeals_owner
--

CREATE TYPE public."ListingType" AS ENUM (
    'PRIVATE_INDIVIDUAL',
    'PROFESSIONAL'
);


ALTER TYPE public."ListingType" OWNER TO egodeals_owner;

--
-- Name: PaymentStatus; Type: TYPE; Schema: public; Owner: egodeals_owner
--

CREATE TYPE public."PaymentStatus" AS ENUM (
    'PENDING',
    'COMPLETED',
    'FAILED',
    'REFUNDED'
);


ALTER TYPE public."PaymentStatus" OWNER TO egodeals_owner;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: Admin; Type: TABLE; Schema: public; Owner: egodeals_owner
--

CREATE TABLE public."Admin" (
    id text NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    password text NOT NULL,
    permissions text[],
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Admin" OWNER TO egodeals_owner;

--
-- Name: AdminApproval; Type: TABLE; Schema: public; Owner: egodeals_owner
--

CREATE TABLE public."AdminApproval" (
    id text NOT NULL,
    "listingId" integer NOT NULL,
    "adminId" text NOT NULL,
    status public."ListingStatus" DEFAULT 'PENDING_APPROVAL'::public."ListingStatus" NOT NULL,
    comments text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."AdminApproval" OWNER TO egodeals_owner;

--
-- Name: AdminBanner; Type: TABLE; Schema: public; Owner: egodeals_owner
--

CREATE TABLE public."AdminBanner" (
    id integer NOT NULL,
    "Image" text NOT NULL,
    "ListingUrl" text,
    active boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."AdminBanner" OWNER TO egodeals_owner;

--
-- Name: AdminBanner_id_seq; Type: SEQUENCE; Schema: public; Owner: egodeals_owner
--

CREATE SEQUENCE public."AdminBanner_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."AdminBanner_id_seq" OWNER TO egodeals_owner;

--
-- Name: AdminBanner_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: egodeals_owner
--

ALTER SEQUENCE public."AdminBanner_id_seq" OWNED BY public."AdminBanner".id;


--
-- Name: Banner; Type: TABLE; Schema: public; Owner: egodeals_owner
--

CREATE TABLE public."Banner" (
    id integer NOT NULL,
    "Image" text NOT NULL,
    "ListingUrl" text,
    active boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."Banner" OWNER TO egodeals_owner;

--
-- Name: Banner_id_seq; Type: SEQUENCE; Schema: public; Owner: egodeals_owner
--

CREATE SEQUENCE public."Banner_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."Banner_id_seq" OWNER TO egodeals_owner;

--
-- Name: Banner_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: egodeals_owner
--

ALTER SEQUENCE public."Banner_id_seq" OWNED BY public."Banner".id;


--
-- Name: Category; Type: TABLE; Schema: public; Owner: egodeals_owner
--

CREATE TABLE public."Category" (
    id text NOT NULL,
    name text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Category" OWNER TO egodeals_owner;

--
-- Name: City; Type: TABLE; Schema: public; Owner: egodeals_owner
--

CREATE TABLE public."City" (
    id text NOT NULL,
    name text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."City" OWNER TO egodeals_owner;

--
-- Name: Favorite; Type: TABLE; Schema: public; Owner: egodeals_owner
--

CREATE TABLE public."Favorite" (
    id text NOT NULL,
    "userId" integer NOT NULL,
    "listingId" integer NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."Favorite" OWNER TO egodeals_owner;

--
-- Name: HomeCategory; Type: TABLE; Schema: public; Owner: egodeals_owner
--

CREATE TABLE public."HomeCategory" (
    id text NOT NULL,
    "iconName" text NOT NULL,
    color text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "categoryId" text NOT NULL,
    "order" integer NOT NULL,
    name text NOT NULL
);


ALTER TABLE public."HomeCategory" OWNER TO egodeals_owner;

--
-- Name: Image; Type: TABLE; Schema: public; Owner: egodeals_owner
--

CREATE TABLE public."Image" (
    id text NOT NULL,
    url text NOT NULL,
    "isPrimary" boolean DEFAULT false NOT NULL,
    "isBanner" boolean DEFAULT false NOT NULL,
    "listingId" integer NOT NULL
);


ALTER TABLE public."Image" OWNER TO egodeals_owner;

--
-- Name: Listing; Type: TABLE; Schema: public; Owner: egodeals_owner
--

CREATE TABLE public."Listing" (
    id integer NOT NULL,
    title text NOT NULL,
    description text NOT NULL,
    slug text NOT NULL,
    type public."ListingType" DEFAULT 'PROFESSIONAL'::public."ListingType" NOT NULL,
    price double precision NOT NULL,
    negotiable boolean DEFAULT false NOT NULL,
    tags text[],
    highlights text[],
    "businessHours" jsonb,
    phone text,
    website text,
    status public."ListingStatus" DEFAULT 'DRAFT'::public."ListingStatus" NOT NULL,
    "listingTier" public."ListingTier" NOT NULL,
    "categoryId" text NOT NULL,
    "userId" integer NOT NULL,
    "businessCategory" text,
    "establishedYear" integer,
    "serviceArea" text,
    "teamSize" text,
    rating double precision,
    "reviewCount" integer DEFAULT 0,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "expiresAt" timestamp(3) without time zone NOT NULL,
    "isBannerEnabled" boolean DEFAULT false NOT NULL,
    "subscriptionId" text,
    "cityId" text NOT NULL,
    "locationUrl" text,
    "serviceRadius" integer,
    "youtubeVideo" text
);


ALTER TABLE public."Listing" OWNER TO egodeals_owner;

--
-- Name: ListingImage; Type: TABLE; Schema: public; Owner: egodeals_owner
--

CREATE TABLE public."ListingImage" (
    id text NOT NULL,
    url text NOT NULL,
    "listingId" integer NOT NULL,
    "isPrimary" boolean DEFAULT false NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."ListingImage" OWNER TO egodeals_owner;

--
-- Name: Listing_id_seq; Type: SEQUENCE; Schema: public; Owner: egodeals_owner
--

CREATE SEQUENCE public."Listing_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."Listing_id_seq" OWNER TO egodeals_owner;

--
-- Name: Listing_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: egodeals_owner
--

ALTER SEQUENCE public."Listing_id_seq" OWNED BY public."Listing".id;


--
-- Name: Message; Type: TABLE; Schema: public; Owner: egodeals_owner
--

CREATE TABLE public."Message" (
    id text NOT NULL,
    "senderId" integer NOT NULL,
    "receiverId" integer NOT NULL,
    "listingId" integer NOT NULL,
    content text NOT NULL,
    "isRead" boolean DEFAULT false NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."Message" OWNER TO egodeals_owner;

--
-- Name: OfferZone; Type: TABLE; Schema: public; Owner: egodeals_owner
--

CREATE TABLE public."OfferZone" (
    "vendorName" text NOT NULL,
    discount text NOT NULL,
    "promoCode" text NOT NULL,
    category text NOT NULL,
    description text NOT NULL,
    "validUntil" text NOT NULL,
    rating double precision NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    id integer NOT NULL,
    link text
);


ALTER TABLE public."OfferZone" OWNER TO egodeals_owner;

--
-- Name: OfferZone_id_seq; Type: SEQUENCE; Schema: public; Owner: egodeals_owner
--

CREATE SEQUENCE public."OfferZone_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."OfferZone_id_seq" OWNER TO egodeals_owner;

--
-- Name: OfferZone_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: egodeals_owner
--

ALTER SEQUENCE public."OfferZone_id_seq" OWNED BY public."OfferZone".id;


--
-- Name: Page; Type: TABLE; Schema: public; Owner: egodeals_owner
--

CREATE TABLE public."Page" (
    id text NOT NULL,
    title text NOT NULL,
    slug text NOT NULL,
    content text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Page" OWNER TO egodeals_owner;

--
-- Name: Payment; Type: TABLE; Schema: public; Owner: egodeals_owner
--

CREATE TABLE public."Payment" (
    id text NOT NULL,
    "listingId" integer NOT NULL,
    amount double precision NOT NULL,
    currency text DEFAULT 'INR'::text NOT NULL,
    "paymentMethod" text NOT NULL,
    "transactionId" text NOT NULL,
    status public."PaymentStatus" NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Payment" OWNER TO egodeals_owner;

--
-- Name: Promotion; Type: TABLE; Schema: public; Owner: egodeals_owner
--

CREATE TABLE public."Promotion" (
    id text NOT NULL,
    "listingId" integer NOT NULL,
    price double precision NOT NULL,
    "startDate" timestamp(3) without time zone NOT NULL,
    "endDate" timestamp(3) without time zone,
    "durationDays" integer NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Promotion" OWNER TO egodeals_owner;

--
-- Name: Review; Type: TABLE; Schema: public; Owner: egodeals_owner
--

CREATE TABLE public."Review" (
    id text NOT NULL,
    title text NOT NULL,
    description text NOT NULL,
    rating double precision DEFAULT 5.0 NOT NULL,
    "userId" integer NOT NULL,
    "listingId" integer NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Review" OWNER TO egodeals_owner;

--
-- Name: SubscriptionPlan; Type: TABLE; Schema: public; Owner: egodeals_owner
--

CREATE TABLE public."SubscriptionPlan" (
    id text NOT NULL,
    name text NOT NULL,
    description text NOT NULL,
    "durationDays" integer NOT NULL,
    "promotionDays" integer NOT NULL,
    "tierType" public."ListingTier" NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "adminId" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    price numeric
);


ALTER TABLE public."SubscriptionPlan" OWNER TO egodeals_owner;

--
-- Name: User; Type: TABLE; Schema: public; Owner: egodeals_owner
--

CREATE TABLE public."User" (
    id integer NOT NULL,
    email text NOT NULL,
    password text NOT NULL,
    "firstName" text,
    "lastName" text,
    phone text,
    city text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."User" OWNER TO egodeals_owner;

--
-- Name: User_id_seq; Type: SEQUENCE; Schema: public; Owner: egodeals_owner
--

CREATE SEQUENCE public."User_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."User_id_seq" OWNER TO egodeals_owner;

--
-- Name: User_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: egodeals_owner
--

ALTER SEQUENCE public."User_id_seq" OWNED BY public."User".id;


--
-- Name: _HomeCategoryToListing; Type: TABLE; Schema: public; Owner: egodeals_owner
--

CREATE TABLE public."_HomeCategoryToListing" (
    "A" text NOT NULL,
    "B" integer NOT NULL
);


ALTER TABLE public."_HomeCategoryToListing" OWNER TO egodeals_owner;

--
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: egodeals_owner
--

CREATE TABLE public._prisma_migrations (
    id character varying(36) NOT NULL,
    checksum character varying(64) NOT NULL,
    finished_at timestamp with time zone,
    migration_name character varying(255) NOT NULL,
    logs text,
    rolled_back_at timestamp with time zone,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    applied_steps_count integer DEFAULT 0 NOT NULL
);


ALTER TABLE public._prisma_migrations OWNER TO egodeals_owner;

--
-- Name: AdminBanner id; Type: DEFAULT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."AdminBanner" ALTER COLUMN id SET DEFAULT nextval('public."AdminBanner_id_seq"'::regclass);


--
-- Name: Banner id; Type: DEFAULT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."Banner" ALTER COLUMN id SET DEFAULT nextval('public."Banner_id_seq"'::regclass);


--
-- Name: Listing id; Type: DEFAULT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."Listing" ALTER COLUMN id SET DEFAULT nextval('public."Listing_id_seq"'::regclass);


--
-- Name: OfferZone id; Type: DEFAULT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."OfferZone" ALTER COLUMN id SET DEFAULT nextval('public."OfferZone_id_seq"'::regclass);


--
-- Name: User id; Type: DEFAULT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."User" ALTER COLUMN id SET DEFAULT nextval('public."User_id_seq"'::regclass);


--
-- Data for Name: Admin; Type: TABLE DATA; Schema: public; Owner: egodeals_owner
--

COPY public."Admin" (id, name, email, password, permissions, "createdAt", "updatedAt") FROM stdin;
1	admin	admin@gmail.com	$2b$10$fN73D/MWkZ9AEbFN90mHzulzEgzYU/7E.2K2aBMUnn4sSTVetO/ta	{""}	2025-05-18 18:51:24.631	2025-05-18 18:51:24.631
9f31fd9c-bb09-4448-a2da-9d367bf51f6c	Egodeals	admin@egodeals.com	$2b$10$60PE0pTFR.KXEubzWQCXHeVS857.tu/UEQzbkB7ee20Yn2VsPSGlO	{BASIC,SUPER,CONTENT}	2025-06-05 08:50:47.66	2025-06-05 08:50:47.66
\.


--
-- Data for Name: AdminApproval; Type: TABLE DATA; Schema: public; Owner: egodeals_owner
--

COPY public."AdminApproval" (id, "listingId", "adminId", status, comments, "createdAt", "updatedAt") FROM stdin;
c01c0d8c-a4f6-4036-b21a-6b1bc3bc90bc	1	9f31fd9c-bb09-4448-a2da-9d367bf51f6c	APPROVED	Approved by admin	2025-06-05 09:17:26.058	2025-06-05 09:17:26.058
\.


--
-- Data for Name: AdminBanner; Type: TABLE DATA; Schema: public; Owner: egodeals_owner
--

COPY public."AdminBanner" (id, "Image", "ListingUrl", active, "createdAt", "updatedAt") FROM stdin;
1	https://cdn.discordapp.com/attachments/1083413486845050891/1379787261788553257/banner.png?ex=68418286&is=68403106&hm=93387f34ff7b8b2c9afecb89773fb655ce5740d8c782f30db857984ff301d46c&	\N	t	2025-06-04 11:44:17.193	2025-06-04 11:44:17.193
\.


--
-- Data for Name: Banner; Type: TABLE DATA; Schema: public; Owner: egodeals_owner
--

COPY public."Banner" (id, "Image", "ListingUrl", active, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: Category; Type: TABLE DATA; Schema: public; Owner: egodeals_owner
--

COPY public."Category" (id, name, "createdAt", "updatedAt") FROM stdin;
1	Business	2025-05-18 18:51:37.144	2025-05-18 18:51:37.144
7c579e12-1ebe-4998-b2d4-83cb1d012cea	REAL ESTATE	2025-06-05 08:51:22.162	2025-06-05 08:51:31.873
e2f697ce-1386-4db7-a5c4-670dce0bacc9	BEAUTY & WELLNESS	2025-06-05 09:00:05.565	2025-06-05 09:00:05.565
da120e18-8a2b-4c11-a5ba-5e2a79c33db9	FOOD & BEVARAGES	2025-06-05 09:07:16.796	2025-06-05 09:07:16.796
\.


--
-- Data for Name: City; Type: TABLE DATA; Schema: public; Owner: egodeals_owner
--

COPY public."City" (id, name, "createdAt", "updatedAt") FROM stdin;
1	Hyderabad	2025-06-04 11:32:15.143	2025-06-04 11:32:15.143
8641bad6-5f4d-4adb-89fe-359cc6e7220d	KAKINADA	2025-06-05 09:08:47.962	2025-06-05 09:08:47.962
\.


--
-- Data for Name: Favorite; Type: TABLE DATA; Schema: public; Owner: egodeals_owner
--

COPY public."Favorite" (id, "userId", "listingId", "createdAt") FROM stdin;
\.


--
-- Data for Name: HomeCategory; Type: TABLE DATA; Schema: public; Owner: egodeals_owner
--

COPY public."HomeCategory" (id, "iconName", color, "createdAt", "updatedAt", "categoryId", "order", name) FROM stdin;
cmbj4zwdx0001ulb0ry0sr3xr	Briefcase	blue	2025-06-05 08:51:06.549	2025-06-05 08:51:06.549	1	1	Business
cmbj50vnb0003ulb0zq0a69kj	LandPlot	green	2025-06-05 08:51:52.246	2025-06-05 08:51:52.246	7c579e12-1ebe-4998-b2d4-83cb1d012cea	2	REAL ESTATE
cmbj5c2gc0005ulb0q6bajn09	Flower	pink	2025-06-05 09:00:34.283	2025-06-05 09:00:34.283	e2f697ce-1386-4db7-a5c4-670dce0bacc9	3	BEAUTY & WELLNESS
cmbj5lqm10007ulb0reek2by7	GlassWater	yellow	2025-06-05 09:08:05.496	2025-06-05 09:08:05.496	da120e18-8a2b-4c11-a5ba-5e2a79c33db9	4	FOOD & BEVARAGES
\.


--
-- Data for Name: Image; Type: TABLE DATA; Schema: public; Owner: egodeals_owner
--

COPY public."Image" (id, url, "isPrimary", "isBanner", "listingId") FROM stdin;
\.


--
-- Data for Name: Listing; Type: TABLE DATA; Schema: public; Owner: egodeals_owner
--

COPY public."Listing" (id, title, description, slug, type, price, negotiable, tags, highlights, "businessHours", phone, website, status, "listingTier", "categoryId", "userId", "businessCategory", "establishedYear", "serviceArea", "teamSize", rating, "reviewCount", "createdAt", "updatedAt", "expiresAt", "isBannerEnabled", "subscriptionId", "cityId", "locationUrl", "serviceRadius", "youtubeVideo") FROM stdin;
1	Urban Glow Salon & Spa	Urban Glow is a premium unisex salon and spa located in Banjara Hills, Hyderabad. We provide a wide range of beauty and wellness services including hair styling, facials, body massage, bridal packages, and more. Certified professionals and a relaxing ambiance ensure the best customer experience.	urban-glow-salon-spa	PROFESSIONAL	999	t	{Salon,Spa,Haircut,"Bridal Makeup","Banjara Hills"}	{"10+ years experience","Free Items and Discount"}	{"sunday": {"open": "", "close": ""}, "saturday": {"open": "11:30", "close": "17:45"}, "weekdays": {"open": "09:30", "close": "19:00"}}	9988776655	https://urbanglow.in	APPROVED	PREMIUM	e2f697ce-1386-4db7-a5c4-670dce0bacc9	1	Beauty & Welness	2015	\N	\N	\N	\N	2025-06-05 09:16:03.793	2025-06-05 09:17:25.909	2025-08-04 09:16:48.199	t	2	1	https://maps.app.goo.gl/tzS4Ddzq3Mam4cNQA	10	https://www.youtube.com/watch?v=WssGdsEQ51A
\.


--
-- Data for Name: ListingImage; Type: TABLE DATA; Schema: public; Owner: egodeals_owner
--

COPY public."ListingImage" (id, url, "listingId", "isPrimary", "createdAt") FROM stdin;
\.


--
-- Data for Name: Message; Type: TABLE DATA; Schema: public; Owner: egodeals_owner
--

COPY public."Message" (id, "senderId", "receiverId", "listingId", content, "isRead", "createdAt") FROM stdin;
\.


--
-- Data for Name: OfferZone; Type: TABLE DATA; Schema: public; Owner: egodeals_owner
--

COPY public."OfferZone" ("vendorName", discount, "promoCode", category, description, "validUntil", rating, "isActive", "createdAt", "updatedAt", id, link) FROM stdin;
Cut & Style Saloon	30% off	EGODEALS30	General	Cut & Style exclusive coupon	2025-06-06	4	t	2025-06-05 09:09:45.1	2025-06-05 09:09:45.1	1	https://egodeals.com
\.


--
-- Data for Name: Page; Type: TABLE DATA; Schema: public; Owner: egodeals_owner
--

COPY public."Page" (id, title, slug, content, "createdAt", "updatedAt") FROM stdin;
de9e7da5-f8ad-413a-b7ee-793870962945	Terms of Service	terms-of-service	<h1><strong>Terms of Service</strong></h1><p><strong>Effective Date:</strong> [Insert Date]</p><p>Welcome to [Your Company Name]! By using our website, app, or services, you agree to the following Terms of Service ("Terms"). Please read them carefully.</p><h2>1. Acceptance of Terms</h2><p>By accessing or using our services, you agree to be bound by these Terms. If you do not agree, you may not access or use our services.</p><h2>2. Changes to the Terms</h2><p>We may update these Terms from time to time. If we make material changes, we will notify you by updating the "Effective Date" or through other appropriate means. Your continued use after changes means you accept the updated Terms.</p>	2025-06-05 09:13:08.532	2025-06-05 09:13:08.532
\.


--
-- Data for Name: Payment; Type: TABLE DATA; Schema: public; Owner: egodeals_owner
--

COPY public."Payment" (id, "listingId", amount, currency, "paymentMethod", "transactionId", status, "createdAt", "updatedAt") FROM stdin;
d03e1b32-505d-4a20-9eef-8c018a391ae2	1	8.5	INR	RAZORPAY	pay_QdShWXbGTa1a4Z	COMPLETED	2025-06-05 09:16:48.43	2025-06-05 09:16:48.43
\.


--
-- Data for Name: Promotion; Type: TABLE DATA; Schema: public; Owner: egodeals_owner
--

COPY public."Promotion" (id, "listingId", price, "startDate", "endDate", "durationDays", "isActive", "createdAt", "updatedAt") FROM stdin;
a236ab59-16ba-4b27-acc0-83451edc7b3b	1	0	2025-06-05 09:16:04.86	2025-06-12 09:16:04.86	7	t	2025-06-05 09:16:04.862	2025-06-05 09:16:04.862
03464fe7-a3f2-4fbb-9ed7-d63273b4e7c5	1	0	2025-06-05 09:16:48.316	2025-06-12 09:16:48.316	7	t	2025-06-05 09:16:48.318	2025-06-05 09:16:48.318
\.


--
-- Data for Name: Review; Type: TABLE DATA; Schema: public; Owner: egodeals_owner
--

COPY public."Review" (id, title, description, rating, "userId", "listingId", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: SubscriptionPlan; Type: TABLE DATA; Schema: public; Owner: egodeals_owner
--

COPY public."SubscriptionPlan" (id, name, description, "durationDays", "promotionDays", "tierType", "isActive", "adminId", "createdAt", "updatedAt", price) FROM stdin;
1	Free	Basic listing with essential features	30	0	FREE	t	1	2025-05-18 18:54:08.874	2025-05-18 18:54:08.874	0
3	Premium+	Maximum visibility with extended promotion and longest duration	120	30	PREMIUM_PLUS	t	1	2025-05-18 18:54:08.874	2025-05-18 18:54:08.874	150
2	Premium	Enhanced visibility with promotion and extended duration	60	7	PREMIUM	t	1	2025-05-18 18:54:08.874	2025-05-18 18:54:08.874	8.5
\.


--
-- Data for Name: User; Type: TABLE DATA; Schema: public; Owner: egodeals_owner
--

COPY public."User" (id, email, password, "firstName", "lastName", phone, city, "createdAt", "updatedAt") FROM stdin;
1	user@gmail.com	$2b$10$fN73D/MWkZ9AEbFN90mHzulzEgzYU/7E.2K2aBMUnn4sSTVetO/ta	User	Test	1234567890	user@gmail.com	2025-05-18 18:52:13.355	2025-05-18 18:52:13.355
\.


--
-- Data for Name: _HomeCategoryToListing; Type: TABLE DATA; Schema: public; Owner: egodeals_owner
--

COPY public."_HomeCategoryToListing" ("A", "B") FROM stdin;
\.


--
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: egodeals_owner
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
d710146e-b599-4759-9a7d-c315d4972fb2	1269160ad5347a8e9880dc9c15b56a6e1e13353880bd619b46e1ead3acc05c13	2025-06-04 10:47:22.151384+00	20250518184748_init	\N	\N	2025-06-04 10:47:21.777637+00	1
e85b84d2-b5df-451b-ab52-eaad774bdec8	23d7a72d36348714751b7345175d32c89fd656ab12ad32242b54e751884ed1b2	2025-06-04 10:47:27.754632+00	20250530112035_added_homecategory	\N	\N	2025-06-04 10:47:27.445487+00	1
23c3f728-df94-46c7-a004-732815198d1b	128a6e41d73f5d8200706a959290175f02a6add2f21b43a7767b792717b68564	2025-06-04 10:47:22.642018+00	20250518203706_city_changes	\N	\N	2025-06-04 10:47:22.296761+00	1
51ec2950-e296-46ec-be80-d3e39997aa13	da473a420c4d377252ba4555890d318e4adc1dafd9463ef796fb1a350fd2bb1e	2025-06-04 10:47:23.072676+00	20250521182843_added_new_fields	\N	\N	2025-06-04 10:47:22.768934+00	1
212c2c23-42ba-4198-808c-8b2725e25e95	aa51242079642116401032af2887cf07fc4f676862c361364c34a1c66d9993e2	2025-06-04 10:47:23.499052+00	20250522200203_added_offer_zone	\N	\N	2025-06-04 10:47:23.189698+00	1
5706e3a5-6e14-4907-8c54-7633b24d0d97	a926da868e792996a6ba310453010444fa066f1983082184df6cb174e955b987	2025-06-04 10:47:28.186219+00	20250530123446_added_homecategory	\N	\N	2025-06-04 10:47:27.877139+00	1
e7970382-fb4c-4a1f-b1f4-27e290e751c6	23f54b8e09ed26e1e391f62eb0ed8b32a63ed50f62f2eda66a5e6e919b60bbd9	2025-06-04 10:47:23.921852+00	20250522200603_added_offer_zone	\N	\N	2025-06-04 10:47:23.616196+00	1
3b1f0187-8ada-4507-8c5e-e89c4702283b	984909b2866912365526c8959a76591a1fed481ffd02d9bf876c2ea0b3cd2c0a	2025-06-04 10:47:24.343124+00	20250522200734_added_offer_zone	\N	\N	2025-06-04 10:47:24.045482+00	1
3bb7ef3f-f3fd-4b73-9129-5f0afe564561	7da272f44b92c9c76de3aebf5916bfaf43ee5e36bfff0d0c140a6c222924f15d	2025-06-04 10:47:24.767421+00	20250523073526_added_link_offer_zone	\N	\N	2025-06-04 10:47:24.473513+00	1
097695f9-e058-44ca-a092-7962a71bf3b3	97786f38ce7acf15c0b698aed1a53d8a7770de53824e9db509ec9be9a32f1cd6	2025-06-04 10:47:25.197803+00	20250523073634_added_link_offer_zone	\N	\N	2025-06-04 10:47:24.896403+00	1
c8343c36-ecd7-4277-9ed2-1e8e533cc1aa	66e6c8c6c02304b6b078918803e84120768144adcfe922326fcdb2c20a26e33e	2025-06-04 10:47:25.622703+00	20250526182334_added_admin_banner	\N	\N	2025-06-04 10:47:25.315161+00	1
a50600cc-6431-4afa-8782-398c2c6be02e	c628e066448ab80548492d14e439a2dcce884f81e15a0f5b2756feee5108b669	2025-06-04 10:47:26.050923+00	20250529100851_added_admin_pages	\N	\N	2025-06-04 10:47:25.745906+00	1
0d777c75-e398-409e-9e95-ba504e660d81	06c0369e4ef84ee74a8a05113e7710f2cccd610a26ada8cb9a492bff4f66abfb	2025-06-04 10:47:26.471005+00	20250529153759_added_adminbanner	\N	\N	2025-06-04 10:47:26.168127+00	1
cb189cc6-0257-4edd-8af5-0d6efc583485	60c9f06b1da68a1d0c63c530c42eca0fccb3a434f23cbb6613d8669f8074114e	2025-06-04 10:47:26.896597+00	20250529174408_added_reviewsystem	\N	\N	2025-06-04 10:47:26.587169+00	1
0a77bb8c-e0d5-49e8-b8d9-04423a51bcc9	a5dc693e1bb487818c0b7b04cbfc904b8334c5e5cb998fea2de48980dd603233	2025-06-04 10:47:27.318026+00	20250530105100_added_homecategory	\N	\N	2025-06-04 10:47:27.014449+00	1
\.


--
-- Name: AdminBanner_id_seq; Type: SEQUENCE SET; Schema: public; Owner: egodeals_owner
--

SELECT pg_catalog.setval('public."AdminBanner_id_seq"', 1, true);


--
-- Name: Banner_id_seq; Type: SEQUENCE SET; Schema: public; Owner: egodeals_owner
--

SELECT pg_catalog.setval('public."Banner_id_seq"', 1, false);


--
-- Name: Listing_id_seq; Type: SEQUENCE SET; Schema: public; Owner: egodeals_owner
--

SELECT pg_catalog.setval('public."Listing_id_seq"', 1, true);


--
-- Name: OfferZone_id_seq; Type: SEQUENCE SET; Schema: public; Owner: egodeals_owner
--

SELECT pg_catalog.setval('public."OfferZone_id_seq"', 1, true);


--
-- Name: User_id_seq; Type: SEQUENCE SET; Schema: public; Owner: egodeals_owner
--

SELECT pg_catalog.setval('public."User_id_seq"', 1, false);


--
-- Name: AdminApproval AdminApproval_pkey; Type: CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."AdminApproval"
    ADD CONSTRAINT "AdminApproval_pkey" PRIMARY KEY (id);


--
-- Name: AdminBanner AdminBanner_pkey; Type: CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."AdminBanner"
    ADD CONSTRAINT "AdminBanner_pkey" PRIMARY KEY (id);


--
-- Name: Admin Admin_pkey; Type: CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."Admin"
    ADD CONSTRAINT "Admin_pkey" PRIMARY KEY (id);


--
-- Name: Banner Banner_pkey; Type: CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."Banner"
    ADD CONSTRAINT "Banner_pkey" PRIMARY KEY (id);


--
-- Name: Category Category_pkey; Type: CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."Category"
    ADD CONSTRAINT "Category_pkey" PRIMARY KEY (id);


--
-- Name: City City_pkey; Type: CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."City"
    ADD CONSTRAINT "City_pkey" PRIMARY KEY (id);


--
-- Name: Favorite Favorite_pkey; Type: CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."Favorite"
    ADD CONSTRAINT "Favorite_pkey" PRIMARY KEY (id);


--
-- Name: HomeCategory HomeCategory_pkey; Type: CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."HomeCategory"
    ADD CONSTRAINT "HomeCategory_pkey" PRIMARY KEY (id);


--
-- Name: Image Image_pkey; Type: CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."Image"
    ADD CONSTRAINT "Image_pkey" PRIMARY KEY (id);


--
-- Name: ListingImage ListingImage_pkey; Type: CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."ListingImage"
    ADD CONSTRAINT "ListingImage_pkey" PRIMARY KEY (id);


--
-- Name: Listing Listing_pkey; Type: CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."Listing"
    ADD CONSTRAINT "Listing_pkey" PRIMARY KEY (id);


--
-- Name: Message Message_pkey; Type: CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."Message"
    ADD CONSTRAINT "Message_pkey" PRIMARY KEY (id);


--
-- Name: OfferZone OfferZone_pkey; Type: CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."OfferZone"
    ADD CONSTRAINT "OfferZone_pkey" PRIMARY KEY (id);


--
-- Name: Page Page_pkey; Type: CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."Page"
    ADD CONSTRAINT "Page_pkey" PRIMARY KEY (id);


--
-- Name: Payment Payment_pkey; Type: CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."Payment"
    ADD CONSTRAINT "Payment_pkey" PRIMARY KEY (id);


--
-- Name: Promotion Promotion_pkey; Type: CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."Promotion"
    ADD CONSTRAINT "Promotion_pkey" PRIMARY KEY (id);


--
-- Name: Review Review_pkey; Type: CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."Review"
    ADD CONSTRAINT "Review_pkey" PRIMARY KEY (id);


--
-- Name: SubscriptionPlan SubscriptionPlan_pkey; Type: CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."SubscriptionPlan"
    ADD CONSTRAINT "SubscriptionPlan_pkey" PRIMARY KEY (id);


--
-- Name: User User_pkey; Type: CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."User"
    ADD CONSTRAINT "User_pkey" PRIMARY KEY (id);


--
-- Name: _HomeCategoryToListing _HomeCategoryToListing_AB_pkey; Type: CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."_HomeCategoryToListing"
    ADD CONSTRAINT "_HomeCategoryToListing_AB_pkey" PRIMARY KEY ("A", "B");


--
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- Name: AdminApproval_listingId_key; Type: INDEX; Schema: public; Owner: egodeals_owner
--

CREATE UNIQUE INDEX "AdminApproval_listingId_key" ON public."AdminApproval" USING btree ("listingId");


--
-- Name: Admin_email_key; Type: INDEX; Schema: public; Owner: egodeals_owner
--

CREATE UNIQUE INDEX "Admin_email_key" ON public."Admin" USING btree (email);


--
-- Name: Category_name_key; Type: INDEX; Schema: public; Owner: egodeals_owner
--

CREATE UNIQUE INDEX "Category_name_key" ON public."Category" USING btree (name);


--
-- Name: City_name_key; Type: INDEX; Schema: public; Owner: egodeals_owner
--

CREATE UNIQUE INDEX "City_name_key" ON public."City" USING btree (name);


--
-- Name: Favorite_userId_listingId_key; Type: INDEX; Schema: public; Owner: egodeals_owner
--

CREATE UNIQUE INDEX "Favorite_userId_listingId_key" ON public."Favorite" USING btree ("userId", "listingId");


--
-- Name: HomeCategory_categoryId_key; Type: INDEX; Schema: public; Owner: egodeals_owner
--

CREATE UNIQUE INDEX "HomeCategory_categoryId_key" ON public."HomeCategory" USING btree ("categoryId");


--
-- Name: Listing_slug_key; Type: INDEX; Schema: public; Owner: egodeals_owner
--

CREATE UNIQUE INDEX "Listing_slug_key" ON public."Listing" USING btree (slug);


--
-- Name: Message_listingId_idx; Type: INDEX; Schema: public; Owner: egodeals_owner
--

CREATE INDEX "Message_listingId_idx" ON public."Message" USING btree ("listingId");


--
-- Name: Message_receiverId_idx; Type: INDEX; Schema: public; Owner: egodeals_owner
--

CREATE INDEX "Message_receiverId_idx" ON public."Message" USING btree ("receiverId");


--
-- Name: Message_senderId_idx; Type: INDEX; Schema: public; Owner: egodeals_owner
--

CREATE INDEX "Message_senderId_idx" ON public."Message" USING btree ("senderId");


--
-- Name: OfferZone_isActive_idx; Type: INDEX; Schema: public; Owner: egodeals_owner
--

CREATE INDEX "OfferZone_isActive_idx" ON public."OfferZone" USING btree ("isActive");


--
-- Name: OfferZone_validUntil_idx; Type: INDEX; Schema: public; Owner: egodeals_owner
--

CREATE INDEX "OfferZone_validUntil_idx" ON public."OfferZone" USING btree ("validUntil");


--
-- Name: Page_slug_key; Type: INDEX; Schema: public; Owner: egodeals_owner
--

CREATE UNIQUE INDEX "Page_slug_key" ON public."Page" USING btree (slug);


--
-- Name: Payment_listingId_idx; Type: INDEX; Schema: public; Owner: egodeals_owner
--

CREATE INDEX "Payment_listingId_idx" ON public."Payment" USING btree ("listingId");


--
-- Name: Payment_transactionId_idx; Type: INDEX; Schema: public; Owner: egodeals_owner
--

CREATE INDEX "Payment_transactionId_idx" ON public."Payment" USING btree ("transactionId");


--
-- Name: Promotion_endDate_idx; Type: INDEX; Schema: public; Owner: egodeals_owner
--

CREATE INDEX "Promotion_endDate_idx" ON public."Promotion" USING btree ("endDate");


--
-- Name: Promotion_isActive_idx; Type: INDEX; Schema: public; Owner: egodeals_owner
--

CREATE INDEX "Promotion_isActive_idx" ON public."Promotion" USING btree ("isActive");


--
-- Name: Promotion_listingId_idx; Type: INDEX; Schema: public; Owner: egodeals_owner
--

CREATE INDEX "Promotion_listingId_idx" ON public."Promotion" USING btree ("listingId");


--
-- Name: Review_listingId_idx; Type: INDEX; Schema: public; Owner: egodeals_owner
--

CREATE INDEX "Review_listingId_idx" ON public."Review" USING btree ("listingId");


--
-- Name: Review_userId_idx; Type: INDEX; Schema: public; Owner: egodeals_owner
--

CREATE INDEX "Review_userId_idx" ON public."Review" USING btree ("userId");


--
-- Name: SubscriptionPlan_isActive_idx; Type: INDEX; Schema: public; Owner: egodeals_owner
--

CREATE INDEX "SubscriptionPlan_isActive_idx" ON public."SubscriptionPlan" USING btree ("isActive");


--
-- Name: SubscriptionPlan_tierType_idx; Type: INDEX; Schema: public; Owner: egodeals_owner
--

CREATE INDEX "SubscriptionPlan_tierType_idx" ON public."SubscriptionPlan" USING btree ("tierType");


--
-- Name: User_email_key; Type: INDEX; Schema: public; Owner: egodeals_owner
--

CREATE UNIQUE INDEX "User_email_key" ON public."User" USING btree (email);


--
-- Name: _HomeCategoryToListing_B_index; Type: INDEX; Schema: public; Owner: egodeals_owner
--

CREATE INDEX "_HomeCategoryToListing_B_index" ON public."_HomeCategoryToListing" USING btree ("B");


--
-- Name: AdminApproval AdminApproval_adminId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."AdminApproval"
    ADD CONSTRAINT "AdminApproval_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES public."Admin"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: AdminApproval AdminApproval_listingId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."AdminApproval"
    ADD CONSTRAINT "AdminApproval_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES public."Listing"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Favorite Favorite_listingId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."Favorite"
    ADD CONSTRAINT "Favorite_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES public."Listing"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Favorite Favorite_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."Favorite"
    ADD CONSTRAINT "Favorite_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: HomeCategory HomeCategory_categoryId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."HomeCategory"
    ADD CONSTRAINT "HomeCategory_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES public."Category"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Image Image_listingId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."Image"
    ADD CONSTRAINT "Image_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES public."Listing"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: ListingImage ListingImage_listingId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."ListingImage"
    ADD CONSTRAINT "ListingImage_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES public."Listing"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Listing Listing_categoryId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."Listing"
    ADD CONSTRAINT "Listing_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES public."Category"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Listing Listing_cityId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."Listing"
    ADD CONSTRAINT "Listing_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES public."City"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Listing Listing_subscriptionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."Listing"
    ADD CONSTRAINT "Listing_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") REFERENCES public."SubscriptionPlan"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Listing Listing_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."Listing"
    ADD CONSTRAINT "Listing_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Message Message_listingId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."Message"
    ADD CONSTRAINT "Message_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES public."Listing"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Message Message_receiverId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."Message"
    ADD CONSTRAINT "Message_receiverId_fkey" FOREIGN KEY ("receiverId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Message Message_senderId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."Message"
    ADD CONSTRAINT "Message_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Payment Payment_listingId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."Payment"
    ADD CONSTRAINT "Payment_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES public."Listing"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Promotion Promotion_listingId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."Promotion"
    ADD CONSTRAINT "Promotion_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES public."Listing"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Review Review_listingId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."Review"
    ADD CONSTRAINT "Review_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES public."Listing"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Review Review_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."Review"
    ADD CONSTRAINT "Review_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: SubscriptionPlan SubscriptionPlan_adminId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."SubscriptionPlan"
    ADD CONSTRAINT "SubscriptionPlan_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES public."Admin"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: _HomeCategoryToListing _HomeCategoryToListing_A_fkey; Type: FK CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."_HomeCategoryToListing"
    ADD CONSTRAINT "_HomeCategoryToListing_A_fkey" FOREIGN KEY ("A") REFERENCES public."HomeCategory"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: _HomeCategoryToListing _HomeCategoryToListing_B_fkey; Type: FK CONSTRAINT; Schema: public; Owner: egodeals_owner
--

ALTER TABLE ONLY public."_HomeCategoryToListing"
    ADD CONSTRAINT "_HomeCategoryToListing_B_fkey" FOREIGN KEY ("B") REFERENCES public."Listing"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: cloud_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE cloud_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO neon_superuser WITH GRANT OPTION;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: cloud_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE cloud_admin IN SCHEMA public GRANT ALL ON TABLES TO neon_superuser WITH GRANT OPTION;


--
-- PostgreSQL database dump complete
--


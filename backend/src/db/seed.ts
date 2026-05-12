import { db, client } from './index.js';
import {
  users, categories, policies, policyVersions,
  checklistItems, merchants, merchantPolicies, activityLog
} from './schema.js';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';

async function seed() {
  console.log('🌱 Seeding MerchantGuard KB database...\n');

  // Create tables directly using SQL
  await client.executeMultiple(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'sales',
      avatar_url TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      slug TEXT NOT NULL UNIQUE,
      description TEXT,
      icon TEXT,
      color TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS policies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL REFERENCES categories(id),
      title TEXT NOT NULL,
      slug TEXT NOT NULL,
      content TEXT NOT NULL,
      summary TEXT,
      severity TEXT NOT NULL DEFAULT 'medium',
      current_version INTEGER NOT NULL DEFAULT 1,
      is_archived INTEGER NOT NULL DEFAULT 0,
      created_by INTEGER REFERENCES users(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS policy_versions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      policy_id INTEGER NOT NULL REFERENCES policies(id),
      version INTEGER NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      change_notes TEXT,
      changed_by INTEGER REFERENCES users(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS policy_templates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL REFERENCES categories(id),
      policy_id INTEGER REFERENCES policies(id),
      name TEXT NOT NULL,
      description TEXT,
      file_name TEXT NOT NULL,
      file_path TEXT NOT NULL,
      file_size INTEGER,
      mime_type TEXT,
      download_count INTEGER NOT NULL DEFAULT 0,
      uploaded_by INTEGER REFERENCES users(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS checklist_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL REFERENCES categories(id),
      title TEXT NOT NULL,
      description TEXT,
      is_required INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS merchants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      business_name TEXT NOT NULL,
      contact_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      website TEXT,
      category_id INTEGER NOT NULL REFERENCES categories(id),
      status TEXT NOT NULL DEFAULT 'pending',
      risk_level TEXT NOT NULL DEFAULT 'medium',
      notes TEXT,
      assigned_to INTEGER REFERENCES users(id),
      created_by INTEGER REFERENCES users(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS merchant_policies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      merchant_id INTEGER NOT NULL REFERENCES merchants(id),
      policy_id INTEGER NOT NULL REFERENCES policies(id),
      status TEXT NOT NULL DEFAULT 'pending',
      review_notes TEXT,
      reviewed_by INTEGER REFERENCES users(id),
      reviewed_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS activity_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id),
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id INTEGER,
      details TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Clear existing data
  await client.executeMultiple(`
    DELETE FROM activity_log;
    DELETE FROM merchant_policies;
    DELETE FROM merchants;
    DELETE FROM checklist_items;
    DELETE FROM policy_templates;
    DELETE FROM policy_versions;
    DELETE FROM policies;
    DELETE FROM categories;
    DELETE FROM users;
    DELETE FROM sqlite_sequence;
  `);

  // ─── Seed Users ──────────────────────────────────────────────────
  console.log('  → Creating users...');
  const adminHash = await bcrypt.hash('admin123', 10);
  const complianceHash = await bcrypt.hash('compliance123', 10);
  const salesHash = await bcrypt.hash('sales123', 10);
  const maxHash = await bcrypt.hash('Maslaton007', 10);

  await db.insert(users).values([
    { email: 'admin@paymenthelp.com', passwordHash: adminHash, fullName: 'Andrew Saka', role: 'admin' },
    { email: 'compliance@paymenthelp.com', passwordHash: complianceHash, fullName: 'James Rodriguez', role: 'compliance' },
    { email: 'sales@paymenthelp.com', passwordHash: salesHash, fullName: 'Emily Chen', role: 'sales' },
    { email: 'max@paymenthelp.com', passwordHash: maxHash, fullName: 'Max', role: 'admin' },
  ]);

  // ─── Seed Categories ────────────────────────────────────────────
  console.log('  → Creating industry categories...');
  await db.insert(categories).values([
    { id: 1, name: 'Tobacco', slug: 'tobacco', description: 'Tobacco products, e-cigarettes, vaping devices and related accessories', icon: '🚬', color: '#B45309', sortOrder: 1 },
    { id: 2, name: 'Gambling', slug: 'gambling', description: 'Online and offline gambling, sports betting, casino operations', icon: '🎰', color: '#7C3AED', sortOrder: 2 },
    { id: 3, name: 'CBD', slug: 'cbd', description: 'CBD products, hemp-derived products, and related supplements', icon: '🌿', color: '#059669', sortOrder: 3 },
    { id: 4, name: 'Nutraceuticals', slug: 'nutraceuticals', description: 'Dietary supplements, health products, and functional foods', icon: '💊', color: '#2563EB', sortOrder: 4 },
    { id: 6, name: 'Firearms', slug: 'firearms', description: 'Firearms, ammunition, accessories, and related services', icon: '🔫', color: '#475569', sortOrder: 6 },
    { id: 8, name: 'Others', slug: 'others', description: 'Other high-risk merchant categories requiring specialized compliance', icon: '📋', color: '#6B7280', sortOrder: 8 },
  ]);

  // ─── Seed Policies ──────────────────────────────────────────────
  console.log('  → Creating compliance policies...');
  const policySeedData = [
    { categoryId: 1, title: 'Age Verification Requirements', slug: 'tobacco-age-verification', content: 'All tobacco merchants must implement robust age verification systems. This includes:\n\n1. Online Age Gates: Every tobacco-related website must have an age verification gate before any product pages are accessible.\n2. ID Verification at Point of Sale: All in-person sales require valid government-issued photo ID for customers appearing under 30.\n3. Third-Party Verification Services: Online sales must integrate with approved third-party age verification providers (e.g., Veratad, AgeChecker.Net).\n4. Record Keeping: Maintain verification logs for a minimum of 3 years.\n5. Training: All staff must complete age verification training annually.', summary: 'Comprehensive age verification requirements for all tobacco merchants', severity: 'critical' as const },
    { categoryId: 1, title: 'PACT Act Compliance', slug: 'tobacco-pact-act', content: 'The Prevent All Cigarette Trafficking (PACT) Act compliance requires:\n\n1. Registration with ATF and applicable state agencies.\n2. Tax stamp compliance for all cigarette and smokeless tobacco products.\n3. Shipping carrier verification — UPS and FedEx have individual tobacco shipping policies.\n4. Monthly reporting to state tobacco tax administrators.\n5. Age verification for all deliveries.\n6. Prohibition on sales through USPS.\n7. Proper labeling of all packages containing tobacco products.', summary: 'Federal PACT Act compliance requirements for tobacco sellers', severity: 'critical' as const },
    { categoryId: 1, title: 'Marketing & Advertising Restrictions', slug: 'tobacco-marketing', content: 'Tobacco marketing must comply with FDA and FTC regulations:\n\n1. No marketing directed at minors (under 21).\n2. All advertisements must include required health warnings.\n3. No free samples of tobacco products.\n4. Digital marketing must implement age-gating.\n5. Social media advertising restrictions apply.\n6. Sponsorship of sporting events is prohibited.\n7. Point-of-sale advertising must comply with local ordinances.', summary: 'Advertising and marketing compliance for tobacco products', severity: 'high' as const },
    { categoryId: 2, title: 'State Licensing Requirements', slug: 'gambling-state-licensing', content: 'All gambling merchants must maintain proper state licensing:\n\n1. Obtain gaming licenses in each state of operation.\n2. Background checks for all key personnel and beneficial owners.\n3. Financial suitability requirements must be met.\n4. Regular renewal and compliance reporting.\n5. Display of license information on website and physical locations.\n6. Multi-state operations require separate licenses per jurisdiction.\n7. Maintain relationships with state gaming commissions.', summary: 'State-by-state licensing requirements for gambling operations', severity: 'critical' as const },
    { categoryId: 2, title: 'Anti-Money Laundering (AML) Program', slug: 'gambling-aml', content: 'Comprehensive AML program requirements:\n\n1. Written AML policies and procedures.\n2. Designated AML compliance officer.\n3. Customer Due Diligence (CDD) program.\n4. Know Your Customer (KYC) verification.\n5. Suspicious Activity Reports (SARs) filing.\n6. Currency Transaction Reports (CTRs) for transactions over $10,000.\n7. Record keeping for minimum 5 years.\n8. Annual independent AML audit.\n9. Staff training program with annual updates.', summary: 'AML compliance program for gambling merchants', severity: 'critical' as const },
    { categoryId: 2, title: 'Responsible Gambling Program', slug: 'gambling-responsible', content: 'Mandatory responsible gambling measures:\n\n1. Self-exclusion program enrollment.\n2. Deposit limits and cooling-off periods.\n3. Reality check notifications during play.\n4. Problem gambling resources prominently displayed.\n5. Staff training on identifying problem gambling.\n6. Link to National Council on Problem Gambling.\n7. Age verification for all players.\n8. Underage gambling prevention protocols.', summary: 'Responsible gambling requirements and player protection', severity: 'high' as const },
    { categoryId: 3, title: 'Farm Bill Compliance', slug: 'cbd-farm-bill', content: 'CBD products must comply with the 2018 Farm Bill:\n\n1. Hemp must be sourced from licensed growers.\n2. THC content must be below 0.3% by dry weight.\n3. Certificate of Analysis (COA) required for all products.\n4. Third-party lab testing from ISO-accredited laboratories.\n5. Proper labeling with CBD/THC content.\n6. No therapeutic or medical claims without FDA approval.\n7. State-by-state compliance as regulations vary.\n8. Interstate commerce documentation.', summary: 'Federal Farm Bill compliance for CBD and hemp products', severity: 'critical' as const },
    { categoryId: 3, title: 'Product Testing & Labeling', slug: 'cbd-testing-labeling', content: 'CBD product testing and labeling standards:\n\n1. Third-party lab testing for potency, pesticides, heavy metals, and residual solvents.\n2. Batch-specific Certificates of Analysis.\n3. QR codes linking to lab results on all packaging.\n4. Accurate ingredient lists and allergen warnings.\n5. Net weight and serving information.\n6. Manufacturer contact information.\n7. Lot numbers for traceability.\n8. Storage instructions and expiration dates.', summary: 'Testing and labeling requirements for CBD products', severity: 'high' as const },
    { categoryId: 4, title: 'FDA DSHEA Compliance', slug: 'nutra-fda-dshea', content: 'Dietary Supplement Health and Education Act (DSHEA) compliance:\n\n1. Products must meet DSHEA definition of dietary supplement.\n2. Good Manufacturing Practices (cGMP) compliance per 21 CFR Part 111.\n3. New Dietary Ingredient (NDI) notifications when applicable.\n4. Adverse event reporting to FDA.\n5. Structure/function claims must include FDA disclaimer.\n6. No disease claims without approved NDA.\n7. Proper supplement facts panel.\n8. Manufacturing facility registration with FDA.', summary: 'FDA compliance requirements for dietary supplements', severity: 'critical' as const },
    { categoryId: 4, title: 'Advertising Substantiation', slug: 'nutra-advertising', content: 'FTC advertising requirements for nutraceuticals:\n\n1. All claims must be truthful and not misleading.\n2. Claims must be substantiated by competent and reliable scientific evidence.\n3. Testimonials must reflect typical results or include clear disclaimers.\n4. Before-and-after representations must be truthful.\n5. Money-back guarantee terms must be clearly stated.\n6. Subscription and auto-ship terms must be disclosed prominently.\n7. Celebrity endorsements require material connection disclosures.\n8. Clinical study references must be accurate.', summary: 'FTC advertising compliance for supplement marketing', severity: 'high' as const },
    { categoryId: 6, title: 'Federal Firearms License (FFL) Verification', slug: 'firearms-ffl', content: 'FFL verification and compliance requirements:\n\n1. Valid Federal Firearms License required for all dealers.\n2. FFL verification through ATF EZ Check system.\n3. Background check compliance via NICS.\n4. ATF Form 4473 for all sales.\n5. Bound book (Acquisition & Disposition) record keeping.\n6. Annual inventory reconciliation.\n7. State and local permit requirements.\n8. Prohibited person screening protocols.', summary: 'Federal firearms licensing and verification requirements', severity: 'critical' as const },
    { categoryId: 6, title: 'Shipping & Transport Compliance', slug: 'firearms-shipping', content: 'Firearms shipping and transport regulations:\n\n1. Firearms must be shipped to FFL holders only.\n2. UPS and FedEx specific packaging and labeling requirements.\n3. USPS restrictions on firearms shipping.\n4. Hazardous materials compliance for ammunition.\n5. State-to-state transfer regulations.\n6. International Traffic in Arms Regulations (ITAR) for exports.\n7. Insurance requirements for shipments.\n8. Chain of custody documentation.', summary: 'Shipping and transport compliance for firearms and ammunition', severity: 'high' as const },
    { categoryId: 6, title: 'Marketing and Platform Rules', slug: 'firearms-marketing', content: 'Compliance with third-party platform rules and marketing restrictions:\n\n1. Adhere to social media (Meta, Google) restrictions on firearms advertising.\n2. Proper age-gating on marketing materials.\n3. No promotion of illegal modifications or accessories (e.g., bump stocks).\n4. Compliance with state-specific advertising bans.\n5. Maintain alternative marketing channels independent of Big Tech platforms.', summary: 'Marketing compliance and platform restrictions for firearms', severity: 'medium' as const },
    { categoryId: 8, title: 'High-Risk Merchant General Compliance', slug: 'others-general', content: 'General compliance requirements for high-risk merchants:\n\n1. Enhanced due diligence documentation.\n2. Business verification and beneficial ownership disclosure.\n3. Processing history and financial statements.\n4. Chargeback monitoring program.\n5. Customer complaint handling procedures.\n6. Website compliance review (terms, privacy policy, refund policy).\n7. PCI DSS compliance certification.\n8. Regular compliance audits.\n9. Incident response plan.\n10. Staff compliance training program.', summary: 'General compliance framework for high-risk merchant categories', severity: 'high' as const },
    { categoryId: 3, title: 'Banking and Payment Processing', slug: 'cbd-banking', content: 'Specific requirements for CBD payment processing:\n\n1. Full transparency with acquiring banks regarding product catalog.\n2. No co-mingling of funds with non-compliant product lines.\n3. Maintained chargeback ratio below 1%.\n4. Regular submission of updated COAs to processor.\n5. Clear billing descriptors to prevent friendly fraud.\n6. Immediate notification of any state or federal warnings/actions.', summary: 'Payment processing compliance rules for CBD merchants', severity: 'high' as const },
    { categoryId: 2, title: 'Geolocation Compliance', slug: 'gambling-geolocation', content: 'Technical requirements for player geolocation:\n\n1. Mandatory integration with approved geolocation service providers.\n2. Block access from restricted states/countries.\n3. Continuous location monitoring during active play sessions.\n4. VPN and proxy detection mechanisms.\n5. Device spoofing prevention.\n6. Regular auditing of geolocation accuracy and logs.', summary: 'Geolocation tracking and verification for online gambling', severity: 'critical' as const },
  ];

  for (const policy of policySeedData) {
    const [result] = await db.insert(policies).values({
      ...policy,
      createdBy: 1,
    }).returning();

    await db.insert(policyVersions).values({
      policyId: result.id,
      version: 1,
      title: policy.title,
      content: policy.content,
      changeNotes: 'Initial version',
      changedBy: 1,
    });
  }

  // ─── Seed Checklist Items ───────────────────────────────────────
  console.log('  → Creating compliance checklists...');
  const checklistData = [
    { categoryId: 1, title: 'Valid state tobacco retail license', description: 'Verify current state tobacco retail license is on file and not expired', isRequired: true, sortOrder: 1 },
    { categoryId: 1, title: 'Age verification system implemented', description: 'Confirm age verification gate on website and ID check process at POS', isRequired: true, sortOrder: 2 },
    { categoryId: 1, title: 'PACT Act registration with ATF', description: 'Verify ATF registration and state tax administrator filings', isRequired: true, sortOrder: 3 },
    { categoryId: 1, title: 'Health warning labels on all marketing', description: 'All advertising includes required FDA health warnings', isRequired: true, sortOrder: 4 },
    { categoryId: 1, title: 'Shipping carrier compliance verified', description: 'Confirmed compliant shipping arrangements with approved carriers', isRequired: true, sortOrder: 5 },
    { categoryId: 1, title: 'Monthly tax reporting current', description: 'All state and federal tobacco tax reports filed on time', isRequired: true, sortOrder: 6 },
    { categoryId: 2, title: 'Valid gaming license per operating state', description: 'Current licensing in each state where gaming services are offered', isRequired: true, sortOrder: 1 },
    { categoryId: 2, title: 'AML program documented and audited', description: 'Written AML program with annual independent audit completed', isRequired: true, sortOrder: 2 },
    { categoryId: 2, title: 'KYC verification for all players', description: 'Automated KYC verification in place for all account holders', isRequired: true, sortOrder: 3 },
    { categoryId: 2, title: 'Responsible gambling tools active', description: 'Self-exclusion, deposit limits, and reality checks functional', isRequired: true, sortOrder: 4 },
    { categoryId: 2, title: 'SAR/CTR filing procedures documented', description: 'Procedures for suspicious activity and currency transaction reporting', isRequired: true, sortOrder: 5 },
    { categoryId: 2, title: 'Geolocation verification active', description: 'IP-based and device-level geolocation to enforce state boundaries', isRequired: true, sortOrder: 6 },
    { categoryId: 3, title: 'Hemp sourced from licensed growers', description: 'Supply chain documentation proving hemp from USDA-licensed sources', isRequired: true, sortOrder: 1 },
    { categoryId: 3, title: 'THC content below 0.3% verified', description: 'Third-party lab results confirming THC levels for all products', isRequired: true, sortOrder: 2 },
    { categoryId: 3, title: 'Certificate of Analysis on file', description: 'Batch-specific COAs from ISO-accredited laboratories', isRequired: true, sortOrder: 3 },
    { categoryId: 3, title: 'Product labels compliant', description: 'Labels include CBD content, ingredients, warnings, and manufacturer info', isRequired: true, sortOrder: 4 },
    { categoryId: 3, title: 'No unapproved health claims', description: 'Marketing materials reviewed for prohibited therapeutic claims', isRequired: true, sortOrder: 5 },
    { categoryId: 4, title: 'cGMP compliance verified', description: 'Manufacturing facility follows current Good Manufacturing Practices', isRequired: true, sortOrder: 1 },
    { categoryId: 4, title: 'Supplement facts panel accurate', description: 'Label information matches third-party testing results', isRequired: true, sortOrder: 2 },
    { categoryId: 4, title: 'Advertising claims substantiated', description: 'All marketing claims backed by competent scientific evidence', isRequired: true, sortOrder: 3 },
    { categoryId: 4, title: 'Adverse event reporting system active', description: 'System in place for reporting serious adverse events to FDA', isRequired: true, sortOrder: 4 },
    { categoryId: 4, title: 'Auto-ship disclosures prominent', description: 'Subscription terms clearly disclosed before purchase', isRequired: true, sortOrder: 5 },
    { categoryId: 6, title: 'Valid FFL on file', description: 'Current Federal Firearms License verified through ATF EZ Check', isRequired: true, sortOrder: 1 },
    { categoryId: 6, title: 'NICS background check compliance', description: 'Background check procedures documented and followed', isRequired: true, sortOrder: 2 },
    { categoryId: 6, title: 'Bound book records current', description: 'Acquisition and Disposition records up to date', isRequired: true, sortOrder: 3 },
    { categoryId: 6, title: 'Shipping compliance verified', description: 'Firearms shipped only to FFL holders with proper documentation', isRequired: true, sortOrder: 4 },
    { categoryId: 6, title: 'State and local compliance confirmed', description: 'All applicable state and local permits and restrictions verified', isRequired: true, sortOrder: 5 },
    { categoryId: 8, title: 'Enhanced due diligence completed', description: 'Full EDD documentation including business verification', isRequired: true, sortOrder: 1 },
    { categoryId: 8, title: 'PCI DSS compliance certified', description: 'Current PCI DSS certification or SAQ on file', isRequired: true, sortOrder: 2 },
    { categoryId: 8, title: 'Website compliance review passed', description: 'Terms, privacy policy, and refund policy reviewed and compliant', isRequired: true, sortOrder: 3 },
    { categoryId: 8, title: 'Chargeback monitoring program active', description: 'Monthly monitoring with alerts for threshold violations', isRequired: true, sortOrder: 4 },
  ];

  await db.insert(checklistItems).values(checklistData);

  // ─── Seed Merchants ─────────────────────────────────────────────
  console.log('  → Creating sample merchants...');
  const merchantData = [
    { businessName: 'SmokeHouse Premium', contactName: 'Robert Williams', email: 'robert@smokehousepremium.com', phone: '(555) 123-4567', website: 'https://smokehousepremium.com', categoryId: 1, status: 'active' as const, riskLevel: 'high' as const, createdBy: 3 },
    { businessName: 'VapeNation Online', contactName: 'Lisa Thompson', email: 'lisa@vapenation.com', phone: '(555) 234-5678', website: 'https://vapenation.com', categoryId: 1, status: 'pending' as const, riskLevel: 'high' as const, createdBy: 3 },
    { businessName: 'LuckyBet Sports', contactName: 'Michael Johnson', email: 'michael@luckybetsports.com', phone: '(555) 345-6789', website: 'https://luckybetsports.com', categoryId: 2, status: 'active' as const, riskLevel: 'critical' as const, createdBy: 3 },
    { businessName: 'CasinoRoyale Digital', contactName: 'Amanda Foster', email: 'amanda@casinoroyale.com', phone: '(555) 456-7890', website: 'https://casinoroyale.digital', categoryId: 2, status: 'active' as const, riskLevel: 'critical' as const, createdBy: 3 },
    { businessName: 'GreenLeaf CBD Co.', contactName: 'David Martinez', email: 'david@greenleafcbd.com', phone: '(555) 567-8901', website: 'https://greenleafcbd.com', categoryId: 3, status: 'active' as const, riskLevel: 'medium' as const, createdBy: 3 },
    { businessName: 'PureHemp Wellness', contactName: 'Sarah Brown', email: 'sarah@purehempwellness.com', phone: '(555) 678-9012', website: 'https://purehempwellness.com', categoryId: 3, status: 'pending' as const, riskLevel: 'medium' as const, createdBy: 3 },
    { businessName: 'VitaBoost Supplements', contactName: 'Chris Anderson', email: 'chris@vitaboost.com', phone: '(555) 789-0123', website: 'https://vitaboost.com', categoryId: 4, status: 'active' as const, riskLevel: 'medium' as const, createdBy: 3 },
    { businessName: 'NutriPeak Labs', contactName: 'Jennifer Lee', email: 'jennifer@nutripeaklabs.com', phone: '(555) 890-1234', website: 'https://nutripeaklabs.com', categoryId: 4, status: 'suspended' as const, riskLevel: 'high' as const, createdBy: 3 },
    { businessName: 'Tactical Arms Supply', contactName: 'John Davis', email: 'john@tacticalarms.com', phone: '(555) 111-2222', website: 'https://tacticalarms.com', categoryId: 6, status: 'active' as const, riskLevel: 'high' as const, createdBy: 3 },
  ];

  for (const merchant of merchantData) {
    const [result] = await db.insert(merchants).values(merchant).returning();

    const industryPolicies = await db.select().from(policies).where(
      eq(policies.categoryId, merchant.categoryId)
    );

    for (const policy of industryPolicies) {
      const randomStatus = merchant.status === 'active'
        ? (Math.random() > 0.3 ? 'approved' as const : 'pending' as const)
        : 'pending' as const;
      await db.insert(merchantPolicies).values({
        merchantId: result.id,
        policyId: policy.id,
        status: randomStatus,
        reviewedBy: randomStatus === 'approved' ? 2 : undefined,
        reviewedAt: randomStatus === 'approved' ? new Date().toISOString() : undefined,
      });
    }
  }

  // ─── Seed Activity Log ──────────────────────────────────────────
  console.log('  → Creating activity log entries...');
  await db.insert(activityLog).values([
    { userId: 1, action: 'created', entityType: 'policy', entityId: 1, details: 'Created policy: Age Verification Requirements' },
    { userId: 1, action: 'created', entityType: 'policy', entityId: 4, details: 'Created policy: State Licensing Requirements' },
    { userId: 3, action: 'created', entityType: 'merchant', entityId: 1, details: 'Created merchant: SmokeHouse Premium' },
    { userId: 2, action: 'approved', entityType: 'merchant_policy', entityId: 1, details: 'Approved policy "Age Verification" for SmokeHouse Premium' },
    { userId: 3, action: 'created', entityType: 'merchant', entityId: 3, details: 'Created merchant: LuckyBet Sports' },
    { userId: 2, action: 'approved', entityType: 'merchant_policy', entityId: 3, details: 'Approved policy "State Licensing" for LuckyBet Sports' },
    { userId: 1, action: 'updated', entityType: 'policy', entityId: 7, details: 'Updated policy to v2: Farm Bill Compliance' },
    { userId: 3, action: 'created', entityType: 'merchant', entityId: 5, details: 'Created merchant: GreenLeaf CBD Co.' },
  ]);

  console.log('\n✅ Database seeded successfully!');
  console.log('   📧 Login credentials:');
  console.log('   Admin:      admin@paymenthelp.com / admin123');
  console.log('   Compliance: compliance@paymenthelp.com / compliance123');
  console.log('   Sales:      sales@paymenthelp.com / sales123\n');
}

seed().catch(console.error);

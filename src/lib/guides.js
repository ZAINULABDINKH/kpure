import catalogData from '../data/catalog.json' with { type: 'json' }

const PRODUCTS = catalogData.products || []

export const BUYING_GUIDES = [
  {
    slug: 'wall-hanging-vs-stand-gauge-kpure',
    title: 'KPure Wall Hanging vs. Stand & Pressure Gauge RO Plant: Which Fits Your Kitchen?',
    shortTitle: 'Wall Hanging vs. Stand & Gauge',
    heroHeading: 'Comparing KPure 100 GPD Domestic Layouts for Pakistani Kitchens',
    heroSubtitle:
      'Both models run the same Vietnam-manufactured 7-stage RO core. Choose based on kitchen cabinetry, floor moisture, and whether you want a live pressure gauge.',
    metaTitle: 'KPure Wall Hanging vs Stand & Pressure Gauge RO Plant Guide | KPure Pakistan',
    metaDescription:
      'Compare KPure 100 GPD 7 Stage Stand & Pressure Gauge (PKR 36,000) and Wall Hanging Model (PKR 34,000) across dimensions, installation, and maintenance.',
    categoryTag: 'Model Comparison',
    readingTime: '4 min read',
    updatedAt: '2026-11-15',
    summary:
      'When two reverse osmosis systems share identical filtration chemistry and Vietnam factory assembly, mounting style and diagnostics decide everyday convenience.',
    quickTakeaways: [
      {
        label: 'Choose Stand & Gauge (PKR 36,000)',
        text: 'Best when placing inside an under-sink cupboard without drilling tiles and monitoring pump pressure directly.',
      },
      {
        label: 'Choose Wall Hanging (PKR 34,000)',
        text: 'Ideal for tiled walls above countertops or narrow utility alcoves where cabinet floor clearance is tight.',
      },
      {
        label: 'Identical 7-Stage Core',
        text: 'Both purify feed water up to 2000 ppm TDS with a 100 GPD membrane, mineral enrichment, and bio-ceramic finish.',
      },
    ],
    productSlugs: [
      'kpure-100-gpd-7-stage-ro-plant-with-stand-gauge',
      'kpure-100-gpd-7-stage-ro-plant-wall-hanging',
    ],
    relatedCategoryPath: '/ro-plant/domestic-ro-plant',
    relatedCategoryName: 'Domestic 7-Stage RO Plants',
    contentHtml: `
      <h2>Shared Engineering Inside Both Boxes</h2>
      <p>Manufactured under a unified production process in Vietnam by Kaizen Hitech, every KPure 100 GPD system follows the same seven-stage purification order: 5-micron sediment pre-screening, granular activated carbon, extruded carbon block, a 100 GPD RO membrane rated for up to 2000 ppm TDS, post-carbon taste polishing, mineral restoration, and a bio-ceramic conditioning stage.</p>
      <p>Both packages also include a pressurized storage tank, dedicated sink faucet, food-grade tubing, and the KPure booster pump backed by a 1-year pump warranty.</p>

      <h2>Side-by-Side Feature Comparison</h2>
      <table>
        <thead>
          <tr>
            <th>Feature</th>
            <th>Stand &amp; Pressure Gauge Model</th>
            <th>Wall Hanging Model</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Price in Pakistan</strong></td>
            <td>PKR 36,000 (Free Delivery)</td>
            <td>PKR 34,000 (Free Delivery)</td>
          </tr>
          <tr>
            <td><strong>Mounting</strong></td>
            <td>Freestanding rigid floor stand</td>
            <td>Compact wall-mount bracket</td>
          </tr>
          <tr>
            <td><strong>Pressure Gauge</strong></td>
            <td>Built-in front dial</td>
            <td>Not included</td>
          </tr>
          <tr>
            <td><strong>Best Kitchen Scenario</strong></td>
            <td>Under-sink cabinets &amp; renters avoiding tile drilling</td>
            <td>Tight kitchens needing open floor/counter clearance</td>
          </tr>
        </tbody>
      </table>

      <h2>Why the Pressure Gauge Helps Long-Term Care</h2>
      <p>A front pressure gauge lets homeowners spot clogged pre-filters visually before output falls off. If operating pressure dips noticeably while the booster pump is running, replacing the monthly PPF sediment cartridge restores flow before stress reaches the membrane.</p>
    `,
    faqs: [
      {
        question: 'Does the Wall Hanging model filter water slower than the Stand model?',
        answer: 'No. Both models use the identical 100 GPD membrane and KPure booster pump, delivering the same daily output.'
      },
      {
        question: 'Is drilling required for the Stand & Pressure Gauge variant?',
        answer: 'No wall drilling is needed for the filtration frame itself — only the separate sink faucet requires a standard sink or bracket hole.'
      },
    ],
  },
  {
    slug: 'understanding-lahore-water-tds-and-ro',
    title: 'Lahore & Punjab Water TDS Explained: Reading ppm Before You Buy an RO Plant',
    shortTitle: 'Lahore Water TDS & RO Basics',
    heroHeading: 'Know Your Household TDS Reading Before Selecting Filtration',
    heroSubtitle:
      'Total Dissolved Solids varies street by street across Lahore depending on municipal supply depth and boring lines. Here is how ppm numbers map to safe drinking water.',
    metaTitle: 'Lahore Water TDS Guide: When You Need a 7-Stage RO Plant | KPure Pakistan',
    metaDescription:
      'Learn what TDS ppm numbers mean in Lahore and across Pakistan, why dissolved salts require reverse osmosis, and how KPure tests tap samples for free.',
    categoryTag: 'Water Science',
    readingTime: '4 min read',
    updatedAt: '2026-11-15',
    summary:
      'Simple inline cartridge filters remove dirt and chlorine taste, whereas dissolved salts (TDS) require semi-permeable reverse osmosis pressure.',
    quickTakeaways: [
      {
        label: 'Below 300 ppm TDS',
        text: 'Acceptable baseline for sediment/carbon filtration when silt or chlorine is the only issue.',
      },
      {
        label: '300 to 2000 ppm TDS',
        text: 'Sweet-to-brackish boring or mixed supply where a 100 GPD KPure RO plant lowers dissolved solids reliably.',
      },
      {
        label: 'Free Sample Check',
        text: 'Bring a capped bottle of your raw tap water to 91-A Ferozpur Road, Lahore for complimentary TDS, pH, hardness & arsenic testing.',
      },
    ],
    productSlugs: [
      'kpure-100-gpd-7-stage-ro-plant-with-stand-gauge',
      'kpure-100-gpd-7-stage-ro-plant-wall-hanging',
    ],
    relatedCategoryPath: '/ro-plant',
    relatedCategoryName: 'KPure RO Systems',
    contentHtml: `
      <h2>What TDS Measures — And What It Leaves Out</h2>
      <p><strong>TDS (Total Dissolved Solids)</strong> measures dissolved inorganic salts such as calcium, magnesium, sodium, bicarbonates, and chlorides in parts per million (ppm). Elevated TDS causes metallic or salty tea taste and white kettle scaling.</p>
      <p>However, TDS alone never identifies hardness balance, pH shift, or trace arsenic. That is why testing a fresh sample of your specific water line beats guessing from a neighbour's reading.</p>

      <h2>Household Water Checkpoints</h2>
      <table>
        <thead>
          <tr>
            <th>Raw Water Profile</th>
            <th>Typical Signs at the Tap</th>
            <th>Recommended Step</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>300 – 900 ppm TDS</strong></td>
            <td>Mild hardness, kettle scale, dull tea flavour</td>
            <td>7-stage 100 GPD RO restores crisp taste with balanced post-minerals</td>
          </tr>
          <tr>
            <td><strong>900 – 2000 ppm TDS</strong></td>
            <td>Noticeably brackish taste, heavy scaling on cookware</td>
            <td>KPure 100 GPD RO reduces TDS safely within domestic design limits</td>
          </tr>
          <tr>
            <td><strong>Above 2000 ppm TDS</strong></td>
            <td>Strongly saline groundwater</td>
            <td>Bring sample to 91-A Ferozpur Road for site-specific sizing advice</td>
          </tr>
        </tbody>
      </table>
    `,
    faqs: [
      {
        question: 'Can boiled tap water replace an RO system for high TDS?',
        answer: 'No. Boiling evaporates pure water and actually concentrates dissolved salts and minerals further rather than removing them.'
      },
      {
        question: 'Does KPure strip every mineral from drinking water?',
        answer: 'While Stage 4 RO removes high dissolved solids, Stages 6 and 7 add mineral balancing and bio-ceramic conditioning so drinking water avoids a flat taste.'
      },
    ],
  },
  {
    slug: 'seven-stage-cartridge-maintenance-calendar',
    title: '7-Stage RO Cartridge Replacement Schedule: Keeping Membrane Flow Strong',
    shortTitle: '7-Stage Maintenance Calendar',
    heroHeading: 'Predictable Filter Care for Clean Output and Longer Membrane Life',
    heroSubtitle:
      'Replacing inexpensive pre-filters on time prevents muddy silt and chlorine from damaging your 100 GPD RO membrane and booster pump.',
    metaTitle: '7-Stage RO Plant Filter Maintenance Schedule in Pakistan | KPure Pakistan',
    metaDescription:
      'Follow KPure’s practical 1-month, 3-month, and 12-month filter replacement schedule for sediment, GAC, CTO, RO membrane, mineral, and bio-ceramic stages.',
    categoryTag: 'Maintenance & Service',
    readingTime: '4 min read',
    updatedAt: '2026-11-15',
    summary:
      'Most domestic RO membrane failures start with a delayed Stage 1 sediment change. Follow this clean replacement rhythm.',
    quickTakeaways: [
      {
        label: 'Every 30 Days',
        text: 'Inspect and replace the 5-micron PPF sediment cartridge sooner if raw water carries monsoon silt or tank rust.',
      },
      {
        label: 'Every 3 Months',
        text: 'Swap GAC granular carbon and CTO carbon block together to shield the membrane from chlorine burn.',
      },
      {
        label: 'Every 12 Months',
        text: 'Refresh Post Carbon, Post Mineral, and Bio-Ceramic stages to maintain clean sweetness and pH balance.',
      },
    ],
    productSlugs: [
      'kpure-100-gpd-7-stage-ro-plant-with-stand-gauge',
      'kpure-100-gpd-7-stage-ro-plant-wall-hanging',
    ],
    relatedCategoryPath: '/services',
    relatedCategoryName: 'Installation & Maintenance',
    contentHtml: `
      <h2>Why Pre-Filter Discipline Saves Money</h2>
      <p>In Pakistani municipal and boring supplies, particulate dirt spikes after tank cleaning, pipe repairs, or heavy rains. The transparent housing on your Stage 1 sediment filter catches these solids first. Leaving an exhausted sediment filter in place reduces flow to the booster pump and forces fine grit downstream.</p>

      <h2>Complete KPure Service Calendar</h2>
      <table>
        <thead>
          <tr>
            <th>Interval</th>
            <th>Stages Replaced</th>
            <th>Why It Matters</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Monthly (Up to 1 Month)</strong></td>
            <td>Stage 1: 5-Micron PPF Sediment</td>
            <td>Stops sand, mud, and rust particles from choking carbon pores</td>
          </tr>
          <tr>
            <td><strong>Quarterly (Every 3 Months)</strong></td>
            <td>Stages 2 &amp; 3: GAC &amp; CTO Carbon</td>
            <td>Adsorbs chlorine that would otherwise oxidize thin-film RO membranes</td>
          </tr>
          <tr>
            <td><strong>Annually (Every 12 Months)</strong></td>
            <td>Stages 5, 6 &amp; 7: Post Carbon, Mineral, Bio-Ceramic</td>
            <td>Restores fresh odour polishing and steady mineral conditioning</td>
          </tr>
          <tr>
            <td><strong>As Output Dictates</strong></td>
            <td>Stage 4: 100 GPD RO Membrane</td>
            <td>Replace when TDS rejection drops or clean tank refill slows sharply</td>
          </tr>
        </tbody>
      </table>
    `,
    faqs: [
      {
        question: 'What happens if my RO plant stays switched off during travel?',
        answer: 'Standing water inside housings goes stagnant after several days unused. Flush the storage tank and inspect pre-filters before drinking again.'
      },
      {
        question: 'Can KPure Lahore technicians perform periodic cartridge changes?',
        answer: 'Yes. Submit a service visit request online or message our Lahore desk on WhatsApp (0304-8205829) to schedule doorstep filter servicing.'
      },
    ],
  },
  {
    slug: 'mineral-and-bio-ceramic-ro-conditioning',
    title: 'Post-Carbon, Mineral & Bio-Ceramic Stages: What Stages 5 to 7 Actually Do',
    shortTitle: 'Stages 5 to 7 Explained',
    heroHeading: 'How KPure Refines Taste and Mineral Balance After the Membrane',
    heroSubtitle:
      'Pure reverse osmosis removes unwanted dissolved salts. KPure completes the cycle with three post-treatment stages engineered for pleasant daily hydration.',
    metaTitle: 'How Post-Carbon, Mineral & Bio-Ceramic RO Stages Work | KPure Pakistan',
    metaDescription:
      'Discover why KPure 7-stage RO systems pair post-carbon taste polishing with mineral restoration and bio-ceramic conditioning.',
    categoryTag: 'Filtration Architecture',
    readingTime: '3 min read',
    updatedAt: '2026-11-15',
    summary:
      'Learn the distinct role of coconut-shell post carbon, mineral enrichment beads, and KPure’s signature Stage 7 bio-ceramic cartridge.',
    quickTakeaways: [
      {
        label: 'Stage 5 — Post Carbon',
        text: 'Neutralizes any rubber or tank-bladder flat notes right before dispensing.',
      },
      {
        label: 'Stage 6 — Post Minerals',
        text: 'Adds back light trace calcium and magnesium so water feels smooth rather than empty.',
      },
      {
        label: 'Stage 7 — Bio-Ceramic',
        text: 'Final conditioning stage integrated across KPure Vietnam-manufactured domestic systems.',
      },
    ],
    productSlugs: [
      'kpure-100-gpd-7-stage-ro-plant-with-stand-gauge',
      'kpure-100-gpd-7-stage-ro-plant-wall-hanging',
    ],
    relatedCategoryPath: '/ro-plant/domestic-ro-plant',
    relatedCategoryName: 'Shop 7-Stage RO Plants',
    contentHtml: `
      <h2>Beyond Salt Rejection: Everyday Palatability</h2>
      <p>Families switching from hard boring water to reverse osmosis sometimes notice an unusually neutral taste during the first week. That happens because an RO membrane removes hardness ions aggressively. Without post-membrane finishing, water from an acidic or very pure membrane can feel flat on the palate.</p>
      <p>Every KPure 100 GPD unit resolves that with three dedicated finishing stages after the membrane and pressurized storage tank:</p>
      <ul>
        <li><strong>Stage 5 (Post Carbon):</strong> Fine activated carbon polishes stored permeate on its way to the faucet, keeping taste clean even when water sits overnight.</li>
        <li><strong>Stage 6 (Post Minerals):</strong> Natural mineral media gently reintroduces light calcium and magnesium for balanced cooking, tea brewing, and drinking comfort.</li>
        <li><strong>Stage 7 (Bio-Ceramic):</strong> Final conditioning media calibrated in Vietnam by Kaizen Hitech specifically for the KPure configuration.</li>
      </ul>
    `,
    faqs: [
      {
        question: 'Are CE and SGS marked cartridges used across these stages?',
        answer: 'Yes. KPure 100 GPD systems use CE and SGS marked filtration cartridges assembled in Vietnam.'
      },
    ],
  },
]

export function getAllGuides() {
  return BUYING_GUIDES
}

export function getGuideBySlug(slug) {
  if (!slug) return null
  return BUYING_GUIDES.find((g) => g.slug === slug) || null
}

export function getProductsForGuide(guide) {
  if (!guide || !Array.isArray(guide.productSlugs)) return []
  return guide.productSlugs
    .map((slug) => PRODUCTS.find((p) => p.slug === slug))
    .filter(Boolean)
}

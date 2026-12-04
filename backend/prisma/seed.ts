import { PrismaClient, Product, Role, ServiceType } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding TAILOR PostgreSQL database with multi-color variants...');

  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.tailoringAppointment.deleteMany();
  await prisma.contactInquiry.deleteMany();
  await prisma.newsletterSubscriber.deleteMany();
  await prisma.measurementProfile.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  const adminPassword = await bcrypt.hash('Admin123!', 10);
  const customerPassword = await bcrypt.hash('Customer123!', 10);

  const admin = await prisma.user.create({
    data: {
      firstName: 'Master',
      lastName: 'Tailor',
      email: 'admin@tailor.com',
      passwordHash: adminPassword,
      phone: '+20 100 000 0007',
      city: 'Cairo',
      address: '007 Zamalek Boutique, Cairo',
      role: Role.ADMIN,
    },
  });

  const customer = await prisma.user.create({
    data: {
      firstName: 'Ahmed',
      lastName: 'Hassan',
      email: 'customer@tailor.com',
      passwordHash: customerPassword,
      phone: '+20 101 234 5678',
      city: 'New Cairo',
      address: 'Villa 14, Fifth Settlement, New Cairo',
      role: Role.CUSTOMER,
      measurements: {
        create: {
          neck: 40,
          chest: 104,
          waist: 88,
          hips: 100,
          shoulder: 47,
          sleeveLength: 64,
          jacketLength: 74,
          trouserLength: 103,
          height: 181,
          weight: 80,
          fitPreference: 'Tailored Fit',
          notes: 'Prefers slightly tapered trousers and functional surgeon cuffs.',
        },
      },
    },
  });

  const categoriesData = [
    {
      name: 'Suits & Vests',
      slug: 'suits-vests',
      description: 'Hand-finished jackets, waistcoats, and bespoke suit sets crafted for distinction.',
      imageUrl: '/images/cat-suits-vests.png',
      sortOrder: 1,
    },
    {
      name: 'Casual Wear',
      slug: 'casual-wear',
      description: 'Elevated off-duty hoodies, overshirts, and contemporary essentials.',
      imageUrl: '/images/cat-casual-wear.png',
      sortOrder: 2,
    },
    {
      name: 'Tuxedos',
      slug: 'tuxedos',
      description: 'Black-tie and ceremonial evening wear tailored for unforgettable occasions.',
      imageUrl: '/images/cat-tuxedos.png',
      sortOrder: 3,
    },
    {
      name: 'Formal Shirts',
      slug: 'formal-shirts',
      description: 'Crisp Egyptian cotton and fine Oxford dress shirts.',
      imageUrl: '/images/cat-formal-shirts.png',
      sortOrder: 4,
    },
    {
      name: 'Pants & Trousers',
      slug: 'pants-trousers',
      description: 'Precision-cut side-tab and pleated trousers for effortless drape.',
      imageUrl: '/images/cat-pants-trousers.png',
      sortOrder: 5,
    },
    {
      name: 'Coats & Blazers',
      slug: 'coats-blazers',
      description: 'Structured checked and peak-lapel blazers for year-round refinement.',
      imageUrl: '/images/cat-coats-blazers.png',
      sortOrder: 6,
    },
  ];

  const categoryMap = new Map<string, string>();
  for (const cat of categoriesData) {
    const created = await prisma.category.create({ data: cat });
    categoryMap.set(cat.slug, created.id);
  }

  const productsData = [
    {
      name: 'Travel Zip Hoodie',
      slug: 'travel-hoodie',
      description:
        'Ultra-soft structured interlock knit zip hoodie with contrast melange lining, engineered for wrinkle-free travel comfort.',
      price: 680,
      salePrice: 600,
      imageUrl: '/images/prod-travel-hoodie.jpg',
      fabric: 'Knitted',
      pattern: 'Solid',
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      colors: ['Forest Green', 'Midnight Navy', 'Burgundy', 'Charcoal Black'],
      colorVariants: [
        { name: 'Forest Green', hex: '#2c4227', imageUrl: '/images/prod-travel-hoodie.jpg' },
        { name: 'Midnight Navy', hex: '#1d2d44', imageUrl: '/images/variants/travel-hoodie-navy.jpg' },
        { name: 'Burgundy', hex: '#6b1d2f', imageUrl: '/images/variants/travel-hoodie-burgundy.jpg' },
        { name: 'Charcoal Black', hex: '#25272a', imageUrl: '/images/variants/travel-hoodie-charcoal.jpg' },
      ],
      isFeatured: true,
      isWedding: false,
      categoryId: categoryMap.get('casual-wear')!,
    },
    {
      name: 'Terracotta Utility Overshirt',
      slug: 'terracotta-overshirt',
      description:
        'Tailored layering overshirt cut from breathable linen-cotton twill with tortoise buttons and twin utility pockets.',
      price: 750,
      salePrice: 600,
      imageUrl: '/images/prod-terracotta-overshirt.jpg',
      fabric: 'Linen',
      pattern: 'Weave',
      sizes: ['S', 'M', 'L', 'XL', 'Custom Fit'],
      colors: ['Terracotta', 'Olive Moss', 'Navy Slate', 'Charcoal'],
      colorVariants: [
        { name: 'Terracotta', hex: '#a84b2c', imageUrl: '/images/prod-terracotta-overshirt.jpg' },
        { name: 'Olive Moss', hex: '#4d5f36', imageUrl: '/images/variants/terracotta-overshirt-olive.jpg' },
        { name: 'Navy Slate', hex: '#223854', imageUrl: '/images/variants/terracotta-overshirt-navy.jpg' },
        { name: 'Charcoal', hex: '#34373c', imageUrl: '/images/variants/terracotta-overshirt-charcoal.jpg' },
      ],
      isFeatured: true,
      isWedding: false,
      categoryId: categoryMap.get('casual-wear')!,
    },
    {
      name: 'Roxie Pocket Overshirt',
      slug: 'roxie-red-overshirt',
      description:
        'Statement brushed cotton overshirt with structured chest flap pocket and clean tailored cuffs, ideal over a crisp white tee.',
      price: 700,
      salePrice: 600,
      imageUrl: '/images/prod-roxie-red-overshirt.jpg',
      fabric: 'Cotton',
      pattern: 'Solid',
      sizes: ['S', 'M', 'L', 'XL', 'Custom Fit'],
      colors: ['Roxie Red', 'Royal Navy', 'Forest Olive', 'Jet Charcoal'],
      colorVariants: [
        { name: 'Roxie Red', hex: '#a81f24', imageUrl: '/images/prod-roxie-red-overshirt.jpg' },
        { name: 'Royal Navy', hex: '#1d3659', imageUrl: '/images/variants/roxie-overshirt-navy.jpg' },
        { name: 'Forest Olive', hex: '#2f5a30', imageUrl: '/images/variants/roxie-overshirt-olive.jpg' },
        { name: 'Jet Charcoal', hex: '#2a2c30', imageUrl: '/images/variants/roxie-overshirt-charcoal.jpg' },
      ],
      isFeatured: true,
      isWedding: false,
      categoryId: categoryMap.get('casual-wear')!,
    },
    {
      name: 'Checked Oxford Formal Shirt',
      slug: 'checked-formal-shirt',
      description:
        'Fine two-ply Egyptian cotton micro-checked dress shirt featuring a semi-spread collar and mother-of-pearl buttons.',
      price: 650,
      salePrice: 600,
      imageUrl: '/images/prod-checked-formal-shirt.jpg',
      fabric: 'Oxford',
      pattern: 'Checked',
      sizes: ['S', 'M', 'L', 'XL', 'XXL', 'Custom Fit'],
      colors: ['Ice Blue', 'Blush Pink', 'Sage Mint', 'Warm Ivory'],
      colorVariants: [
        { name: 'Ice Blue', hex: '#d4dfee', imageUrl: '/images/prod-checked-formal-shirt.jpg' },
        { name: 'Blush Pink', hex: '#ebd5da', imageUrl: '/images/variants/formal-shirt-blush.jpg' },
        { name: 'Sage Mint', hex: '#cfe3d7', imageUrl: '/images/variants/formal-shirt-mint.jpg' },
        { name: 'Warm Ivory', hex: '#efe5ce', imageUrl: '/images/variants/formal-shirt-ivory.jpg' },
      ],
      isFeatured: true,
      isWedding: true,
      categoryId: categoryMap.get('formal-shirts')!,
    },
    {
      name: 'Maroon Tailored Overshirt',
      slug: 'maroon-tailored-overshirt',
      description:
        'Heavyweight cotton-weave overshirt with twin buttoned chest pockets and horn buttons for sharp smart-casual silhouettes.',
      price: 720,
      salePrice: 600,
      imageUrl: '/images/prod-maroon-overshirt.jpg',
      fabric: 'Weave',
      pattern: 'Solid',
      sizes: ['M', 'L', 'XL', 'XXL', 'Custom Fit'],
      colors: ['Deep Maroon', 'Midnight Navy', 'Emerald Pine', 'Espresso Brown'],
      colorVariants: [
        { name: 'Deep Maroon', hex: '#4f1623', imageUrl: '/images/prod-maroon-overshirt.jpg' },
        { name: 'Midnight Navy', hex: '#192a46', imageUrl: '/images/variants/maroon-overshirt-navy.jpg' },
        { name: 'Emerald Pine', hex: '#193e2f', imageUrl: '/images/variants/maroon-overshirt-emerald.jpg' },
        { name: 'Espresso Brown', hex: '#42291d', imageUrl: '/images/variants/maroon-overshirt-espresso.jpg' },
      ],
      isFeatured: true,
      isWedding: false,
      categoryId: categoryMap.get('casual-wear')!,
    },
    {
      name: 'Savile Peak-Lapel Bespoke Suit',
      slug: 'savile-peak-lapel-suit',
      description:
        'Full-canvas peak-lapel suit jacket crafted from Italian Super 130s wool with natural roped shoulders and patch pockets.',
      price: 6800,
      salePrice: 6120,
      imageUrl: '/images/prod-savile-navy-suit.jpg',
      fabric: 'Wool',
      pattern: 'Solid',
      sizes: ['M', 'L', 'XL', 'XXL', 'Custom Fit'],
      colors: ['Olive Moss', 'Midnight Navy', 'Royal Burgundy', 'Charcoal Black'],
      colorVariants: [
        { name: 'Olive Moss', hex: '#5f6f2e', imageUrl: '/images/prod-savile-navy-suit.jpg' },
        { name: 'Midnight Navy', hex: '#233652', imageUrl: '/images/variants/savile-jacket-navy.jpg' },
        { name: 'Royal Burgundy', hex: '#6f1f2f', imageUrl: '/images/variants/savile-jacket-burgundy.jpg' },
        { name: 'Charcoal Black', hex: '#2d3034', imageUrl: '/images/variants/savile-jacket-charcoal.jpg' },
      ],
      isFeatured: false,
      isWedding: true,
      categoryId: categoryMap.get('suits-vests')!,
    },
    {
      name: 'Mayfair Paisley Wedding Waistcoat',
      slug: 'mayfair-paisley-waistcoat',
      description:
        'Double-breasted jacquard silk-blend ceremonial waistcoat paired with matching bow tie — an heirloom statement for grooms.',
      price: 3400,
      salePrice: 2950,
      imageUrl: '/images/prod-mayfair-double-breasted.png',
      fabric: 'Weave',
      pattern: 'Textured',
      sizes: ['S', 'M', 'L', 'XL', 'Custom Fit'],
      colors: ['Burgundy Paisley', 'Midnight Navy', 'Emerald Paisley', 'Antique Gold'],
      colorVariants: [
        { name: 'Burgundy Paisley', hex: '#641d23', imageUrl: '/images/prod-mayfair-double-breasted.png' },
        { name: 'Midnight Navy', hex: '#1c2f52', imageUrl: '/images/variants/waistcoat-navy.png' },
        { name: 'Emerald Paisley', hex: '#184b36', imageUrl: '/images/variants/waistcoat-emerald.png' },
        { name: 'Antique Gold', hex: '#7f5e1e', imageUrl: '/images/variants/waistcoat-gold.png' },
      ],
      isFeatured: false,
      isWedding: true,
      categoryId: categoryMap.get('tuxedos')!,
    },
    {
      name: 'Kensington Summer Linen Blazer',
      slug: 'kensington-summer-linen-blazer',
      description:
        'Unstructured Italian linen peak-lapel wedding & resort blazer designed for effortless elegance in warm destinations.',
      price: 5400,
      salePrice: 4850,
      imageUrl: '/images/prod-kensington-grey-suit.png',
      fabric: 'Linen',
      pattern: 'Solid',
      sizes: ['S', 'M', 'L', 'XL', 'Custom Fit'],
      colors: ['Coral Rose', 'Riviera Sky Blue', 'Sage Linen', 'Champagne Camel'],
      colorVariants: [
        { name: 'Coral Rose', hex: '#df5968', imageUrl: '/images/prod-kensington-grey-suit.png' },
        { name: 'Riviera Sky Blue', hex: '#548ec2', imageUrl: '/images/variants/linen-blazer-sky.png' },
        { name: 'Sage Linen', hex: '#5b8265', imageUrl: '/images/variants/linen-blazer-sage.png' },
        { name: 'Champagne Camel', hex: '#bd9662', imageUrl: '/images/variants/linen-blazer-camel.png' },
      ],
      isFeatured: false,
      isWedding: true,
      categoryId: categoryMap.get('coats-blazers')!,
    },
    {
      name: 'Imperial Windowpane Wool Blazer',
      slug: 'imperial-checked-wool-blazer',
      description:
        'Soft-tailored Super 120s windowpane check blazer with horn buttons and half-canvas chest construction.',
      price: 5200,
      salePrice: 4680,
      imageUrl: '/images/prod-imperial-black-tuxedo.png',
      fabric: 'Wool',
      pattern: 'Checked',
      sizes: ['S', 'M', 'L', 'XL', 'Custom Fit'],
      colors: ['Warm Taupe Check', 'Steel Blue Check', 'Charcoal Check', 'Burgundy Check'],
      colorVariants: [
        { name: 'Warm Taupe Check', hex: '#7c6c5d', imageUrl: '/images/prod-imperial-black-tuxedo.png' },
        { name: 'Steel Blue Check', hex: '#5c728c', imageUrl: '/images/prod-oxford-tailored-trousers.png' },
        { name: 'Charcoal Check', hex: '#43464b', imageUrl: '/images/variants/checked-blazer-charcoal.png' },
        { name: 'Burgundy Check', hex: '#6f3d47', imageUrl: '/images/variants/checked-blazer-burgundy.png' },
      ],
      isFeatured: false,
      isWedding: true,
      categoryId: categoryMap.get('coats-blazers')!,
    },
    {
      name: 'Bond Street Steel-Blue Check Blazer',
      slug: 'bond-street-blue-check-blazer',
      description:
        'Distinguished steel-blue plaid Italian wool blazer crafted for daytime weddings, garden receptions, and executive travel.',
      price: 5200,
      salePrice: 4750,
      imageUrl: '/images/prod-oxford-tailored-trousers.png',
      fabric: 'Wool',
      pattern: 'Checked',
      sizes: ['S', 'M', 'L', 'XL', 'XXL', 'Custom Fit'],
      colors: ['Steel Blue Check', 'Warm Taupe Check', 'Charcoal Check', 'Burgundy Check'],
      colorVariants: [
        { name: 'Steel Blue Check', hex: '#5c728c', imageUrl: '/images/prod-oxford-tailored-trousers.png' },
        { name: 'Warm Taupe Check', hex: '#7c6c5d', imageUrl: '/images/prod-imperial-black-tuxedo.png' },
        { name: 'Charcoal Check', hex: '#43464b', imageUrl: '/images/variants/checked-blazer-charcoal.png' },
        { name: 'Burgundy Check', hex: '#6f3d47', imageUrl: '/images/variants/checked-blazer-burgundy.png' },
      ],
      isFeatured: false,
      isWedding: true,
      categoryId: categoryMap.get('coats-blazers')!,
    },
    {
      name: 'Windsor Side-Tab Dress Trousers',
      slug: 'windsor-olive-trousers',
      description:
        'High-rise tailored trousers with silver buckle side-tab adjusters and cuffed hem for a crisp beltless drape.',
      price: 1950,
      salePrice: 1750,
      imageUrl: '/images/prod-windsor-charcoal-suit.png',
      fabric: 'Cotton',
      pattern: 'Solid',
      sizes: ['S', 'M', 'L', 'XL', 'XXL', 'Custom Fit'],
      colors: ['Olive Green', 'Midnight Navy', 'Sand Beige', 'Charcoal Grey'],
      colorVariants: [
        { name: 'Olive Green', hex: '#526b2d', imageUrl: '/images/prod-windsor-charcoal-suit.png' },
        { name: 'Midnight Navy', hex: '#23354f', imageUrl: '/images/variants/trousers-navy.png' },
        { name: 'Sand Beige', hex: '#bfb5a6', imageUrl: '/images/prod-bond-white-dress-shirt.png' },
        { name: 'Charcoal Grey', hex: '#4e4948', imageUrl: '/images/prod-ivory-dinner-jacket.png' },
      ],
      isFeatured: false,
      isWedding: true,
      categoryId: categoryMap.get('pants-trousers')!,
    },
    {
      name: 'Belgravia Pleated Charcoal Trousers',
      slug: 'belgravia-pleated-trousers',
      description:
        'Double-button Gurkha-inspired pleated worsted wool trousers designed to pair effortlessly with tuxedos and bespoke blazers.',
      price: 2100,
      salePrice: 1850,
      imageUrl: '/images/prod-ivory-dinner-jacket.png',
      fabric: 'Wool',
      pattern: 'Solid',
      sizes: ['S', 'M', 'L', 'XL', 'XXL', 'Custom Fit'],
      colors: ['Charcoal Grey', 'Midnight Navy', 'Sand Beige', 'Olive Green'],
      colorVariants: [
        { name: 'Charcoal Grey', hex: '#4e4948', imageUrl: '/images/prod-ivory-dinner-jacket.png' },
        { name: 'Midnight Navy', hex: '#23354f', imageUrl: '/images/variants/trousers-navy.png' },
        { name: 'Sand Beige', hex: '#bfb5a6', imageUrl: '/images/prod-bond-white-dress-shirt.png' },
        { name: 'Olive Green', hex: '#526b2d', imageUrl: '/images/prod-windsor-charcoal-suit.png' },
      ],
      isFeatured: false,
      isWedding: true,
      categoryId: categoryMap.get('pants-trousers')!,
    },
    {
      name: 'Riviera Sand Side-Tab Trousers',
      slug: 'riviera-sand-trousers',
      description:
        'Warm sand-beige tailored twill trousers with brushed metal side adjusters for destination weddings and refined summer dressing.',
      price: 1950,
      salePrice: 1750,
      imageUrl: '/images/prod-bond-white-dress-shirt.png',
      fabric: 'Cotton',
      pattern: 'Solid',
      sizes: ['S', 'M', 'L', 'XL', 'XXL', 'Custom Fit'],
      colors: ['Sand Beige', 'Olive Green', 'Charcoal Grey', 'Midnight Navy'],
      colorVariants: [
        { name: 'Sand Beige', hex: '#bfb5a6', imageUrl: '/images/prod-bond-white-dress-shirt.png' },
        { name: 'Olive Green', hex: '#526b2d', imageUrl: '/images/prod-windsor-charcoal-suit.png' },
        { name: 'Charcoal Grey', hex: '#4e4948', imageUrl: '/images/prod-ivory-dinner-jacket.png' },
        { name: 'Midnight Navy', hex: '#23354f', imageUrl: '/images/variants/trousers-navy.png' },
      ],
      isFeatured: false,
      isWedding: true,
      categoryId: categoryMap.get('pants-trousers')!,
    },
  ];

  const createdProducts: Product[] = [];
  for (const prod of productsData) {
    const p = await prisma.product.create({
      data: {
        ...prod,
        gallery: prod.colorVariants.map((v) => v.imageUrl),
        stock: 30,
      },
    });
    createdProducts.push(p);
  }

  await prisma.order.create({
    data: {
      orderNumber: 'TLR-100201-884',
      userId: customer.id,
      customerName: 'Ahmed Hassan',
      customerEmail: customer.email,
      customerPhone: customer.phone!,
      shippingAddress: customer.address!,
      city: customer.city!,
      notes: 'Please include garment bag for wedding travel.',
      paymentMethod: 'CASH_ON_DELIVERY',
      subtotal: 6720,
      discount: 672,
      total: 6048,
      promoCode: 'MEGA10',
      status: 'TAILORING',
      items: {
        create: [
          {
            productId: createdProducts[5].id,
            quantity: 1,
            unitPrice: 6120,
            selectedSize: 'Custom Fit',
            selectedColor: 'Midnight Navy',
          },
          {
            productId: createdProducts[0].id,
            quantity: 1,
            unitPrice: 600,
            selectedSize: 'L',
            selectedColor: 'Forest Green',
          },
        ],
      },
    },
  });

  await prisma.tailoringAppointment.create({
    data: {
      userId: customer.id,
      fullName: 'Ahmed Hassan',
      email: customer.email,
      phone: customer.phone!,
      serviceType: ServiceType.MADE_TO_MEASURE,
      locationType: 'HOME_VISIT',
      address: customer.address!,
      preferredDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      preferredTime: '06:00 PM',
      garmentType: '3-Piece Groom Tuxedo',
      fabricPreference: 'Italian Barathea Wool - Midnight Black',
      measurementsJson: {
        chest: 104,
        waist: 88,
        shoulder: 47,
        sleeveLength: 64,
      },
      notes: 'Home fitting session for upcoming wedding.',
      status: 'CONFIRMED',
    },
  });

  await prisma.contactInquiry.create({
    data: {
      fullName: 'Omar El-Sayed',
      email: 'omar.elsayed@example.com',
      phone: '+20 112 987 6543',
      subject: 'Group Groomsmen Suits Package',
      message:
        'Hello TAILOR team, we have a wedding next month and need 5 matching groomsmen suits with custom measurements. Do you offer group fittings at home?',
    },
  });

  await prisma.newsletterSubscriber.create({
    data: { email: 'customer@tailor.com' },
  });

  console.log(
    `Seed complete! Admin: ${admin.email} | Customer: ${customer.email} | Products with color variants: ${createdProducts.length}`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

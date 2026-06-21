import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Admin user
  const password = await bcrypt.hash('admin123', 12);
  await prisma.user.upsert({
    where: { email: 'admin@warungselera.id' },
    update: {},
    create: { email: 'admin@warungselera.id', password, name: 'Admin Warung Selera', role: 'ADMIN' },
  });

  // Categories
  const categories = await Promise.all([
    prisma.menuCategory.upsert({ where: { slug: 'makanan' }, update: {}, create: { name: 'Makanan', slug: 'makanan', icon: '🍛', sortOrder: 1 } }),
    prisma.menuCategory.upsert({ where: { slug: 'minuman' }, update: {}, create: { name: 'Minuman', slug: 'minuman', icon: '🥤', sortOrder: 2 } }),
    prisma.menuCategory.upsert({ where: { slug: 'dessert' }, update: {}, create: { name: 'Dessert', slug: 'dessert', icon: '🍮', sortOrder: 3 } }),
  ]);

  const [makanan, minuman, dessert] = categories;

  // Menus
  const menuItems = [
    { name: 'Nasi Goreng Spesial', slug: 'nasi-goreng-spesial', price: 35000, categoryId: makanan.id, description: 'Nasi goreng dengan topping ayam, telur, dan sayuran segar', isFeatured: true, labels: ['BEST_SELLER', 'SPICY'], image: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400' },
    { name: 'Soto Ayam Kampung', slug: 'soto-ayam-kampung', price: 28000, categoryId: makanan.id, description: 'Soto ayam kampung dengan kuah bening yang gurih', isFeatured: true, labels: ['BEST_SELLER'], image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400' },
    { name: 'Rendang Daging Sapi', slug: 'rendang-daging-sapi', price: 55000, categoryId: makanan.id, description: 'Rendang daging sapi empuk dengan bumbu rempah khas Padang', isFeatured: true, labels: ['SPICY', 'BEST_SELLER'], image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400' },
    { name: 'Gado-gado Jakarta', slug: 'gado-gado-jakarta', price: 25000, categoryId: makanan.id, description: 'Sayuran segar dengan saus kacang khas Jakarta', labels: ['VEGETARIAN'], image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400' },
    { name: 'Ayam Bakar Bumbu Kecap', slug: 'ayam-bakar-bumbu-kecap', price: 45000, categoryId: makanan.id, description: 'Ayam bakar dengan bumbu kecap manis dan rempah pilihan', isFeatured: true, labels: ['PROMO'], image: 'https://images.unsplash.com/photo-1598515213692-b7ae37776e5f?w=400' },
    { name: 'Es Teh Manis', slug: 'es-teh-manis', price: 8000, categoryId: minuman.id, description: 'Teh manis segar dengan es batu', labels: ['BEST_SELLER'], image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400' },
    { name: 'Es Jeruk Peras', slug: 'es-jeruk-peras', price: 12000, categoryId: minuman.id, description: 'Jeruk segar diperas langsung, menyegarkan', image: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=400' },
    { name: 'Jus Alpukat', slug: 'jus-alpukat', price: 18000, categoryId: minuman.id, description: 'Jus alpukat segar dengan susu dan cokelat', labels: ['BEST_SELLER'], image: 'https://images.unsplash.com/photo-1585237672814-8f851a391767?w=400' },
    { name: 'Kopi Susu Kekinian', slug: 'kopi-susu-kekinian', price: 22000, categoryId: minuman.id, description: 'Kopi espresso dengan susu segar dan gula aren', isFeatured: true, labels: ['BEST_SELLER', 'NEW'], image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400' },
    { name: 'Klepon', slug: 'klepon', price: 15000, categoryId: dessert.id, description: 'Klepon tradisional dengan isian gula merah dan taburan kelapa parut', labels: ['BEST_SELLER'], image: 'https://images.unsplash.com/photo-1609501676725-7186f017a4b7?w=400' },
    { name: 'Es Cendol', slug: 'es-cendol', price: 14000, categoryId: dessert.id, description: 'Cendol segar dengan santan dan gula merah', isFeatured: true, labels: ['BEST_SELLER'], image: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=400' },
    { name: 'Pisang Goreng Crispy', slug: 'pisang-goreng-crispy', price: 20000, categoryId: dessert.id, description: 'Pisang goreng crispy dengan topping cokelat dan keju', labels: ['PROMO'], image: 'https://images.unsplash.com/photo-1539944236589-5b2eb9aa9bc1?w=400' },
  ];

  for (const item of menuItems) {
    const { labels, ...data } = item;
    await prisma.menu.upsert({
      where: { slug: item.slug },
      update: {},
      create: {
        ...data,
        labels: { create: labels?.map((l) => ({ label: l as any })) || [] },
      },
    });
  }

  // Gallery images
  const galleryImages = [
    { imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800', category: 'INTERIOR', title: 'Ruang Makan Utama' },
    { imageUrl: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800', category: 'INTERIOR', title: 'Area Lesehan' },
    { imageUrl: 'https://images.unsplash.com/photo-1559329007-40df8a9345d8?w=800', category: 'FOOD', title: 'Nasi Goreng Spesial' },
    { imageUrl: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=800', category: 'FOOD', title: 'Menu Andalan' },
    { imageUrl: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800', category: 'FOOD', title: 'Rendang Sapi' },
    { imageUrl: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800', category: 'INTERIOR', title: 'Suasana Malam' },
  ];

  for (const [i, img] of galleryImages.entries()) {
    await prisma.galleryImage.create({ data: { ...img, category: img.category as any, sortOrder: i } });
  }

  // Promos
  await prisma.promo.createMany({
    data: [
      { title: 'Promo Makan Siang', description: 'Diskon 20% untuk semua menu makanan pukul 12.00–14.00', discount: 20, code: 'SIANG20', isActive: true },
      //{ title: 'Happy Hour Minuman', description: 'Buy 1 Get 1 untuk semua minuman setiap hari Jumat', description: 'Nikmati promo spesial akhir pekan', isActive: true },
    ],
    skipDuplicates: true,
  });

  console.log('✅ Database seeded successfully!');
  console.log('📧 Admin: admin@warungselera.id');
  console.log('🔑 Password: admin123');
}

main().catch(console.error).finally(() => prisma.$disconnect());

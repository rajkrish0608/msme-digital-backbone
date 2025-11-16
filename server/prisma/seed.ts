import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Starting database seed...');

    // Create demo user
    const hashedPassword = await bcrypt.hash('Demo@123', 10);

    const user = await prisma.user.upsert({
        where: { email: 'demo@msme.com' },
        update: {},
        create: {
            email: 'demo@msme.com',
            password: hashedPassword,
            businessName: 'Demo Enterprises Pvt Ltd',
            gstNumber: '29ABCDE1234F1Z5',
        },
    });

    console.log('✅ Created demo user:', user.email);

    // Create sample customers
    const customers = await Promise.all([
        prisma.customer.create({
            data: {
                userId: user.id,
                name: 'Acme Corporation',
                address: '123 MG Road, Bangalore, Karnataka 560001',
                phone: '+91 80 1234 5678',
                email: 'accounts@acme.com',
                gstNumber: '29AABCA1234E1ZX',
            },
        }),
        prisma.customer.create({
            data: {
                userId: user.id,
                name: 'Tech Solutions India',
                address: '456 Cyber City, Gurgaon, Haryana 122002',
                phone: '+91 124 987 6543',
                email: 'billing@techsolutions.in',
                gstNumber: '06AABCT1234F1Z1',
            },
        }),
        prisma.customer.create({
            data: {
                userId: user.id,
                name: 'Global Traders Ltd',
                address: '789 Andheri East, Mumbai, Maharashtra 400069',
                phone: '+91 22 5555 1234',
                email: 'finance@globaltraders.com',
                gstNumber: '27AABCG1234H1Z2',
            },
        }),
        prisma.customer.create({
            data: {
                userId: user.id,
                name: 'Sunrise Manufacturing',
                address: '321 Industrial Area, Pune, Maharashtra 411019',
                phone: '+91 20 6666 7890',
                email: 'accounts@sunrisemfg.in',
                gstNumber: '27AABCS1234M1Z3',
            },
        }),
        prisma.customer.create({
            data: {
                userId: user.id,
                name: 'Metro Retail Stores',
                address: '654 Commercial Street, Chennai, Tamil Nadu 600001',
                phone: '+91 44 4444 3210',
                email: 'payments@metroretail.com',
                gstNumber: '33AABCM1234R1Z4',
            },
        }),
    ]);

    console.log(`✅ Created ${customers.length} customers`);

    // Generate invoices for last 6 months
    const today = new Date();
    const invoices = [];

    for (let i = 0; i < 10; i++) {
        const monthsAgo = Math.floor(i / 2);
        const invoiceDate = new Date(today);
        invoiceDate.setMonth(invoiceDate.getMonth() - monthsAgo);
        invoiceDate.setDate(Math.floor(Math.random() * 28) + 1);

        const customer = customers[i % customers.length];
        const lineItemsCount = Math.floor(Math.random() * 3) + 1;

        let subtotal = 0;
        const lineItemsData = [];

        for (let j = 0; j < lineItemsCount; j++) {
            const quantity = Math.floor(Math.random() * 10) + 1;
            const rate = Math.floor(Math.random() * 5000) + 1000;
            const gstPercent = [5, 12, 18, 28][Math.floor(Math.random() * 4)];
            const amount = quantity * rate;
            const gstAmount = (amount * gstPercent) / 100;

            lineItemsData.push({
                description: [
                    'Software Development Services',
                    'Consulting Services',
                    'Product Supply',
                    'Maintenance Services',
                    'Training Services',
                ][j % 5],
                quantity,
                rate,
                gstPercent,
                amount,
                gstAmount,
            });

            subtotal += amount;
        }

        // Calculate GST (assuming intra-state for CGST+SGST)
        const totalGst = lineItemsData.reduce((sum, item) => sum + item.gstAmount, 0);
        const cgst = totalGst / 2;
        const sgst = totalGst / 2;
        const total = subtotal + totalGst;

        const invoice = await prisma.invoice.create({
            data: {
                invoiceNumber: `INV-2024-${String(1001 + i).padStart(4, '0')}`,
                userId: user.id,
                customerId: customer.id,
                invoiceDate,
                subtotal,
                cgst,
                sgst,
                igst: 0,
                total,
                status: i < 8 ? 'PAID' : i < 9 ? 'ISSUED' : 'DRAFT',
                lineItems: {
                    create: lineItemsData,
                },
            },
            include: {
                lineItems: true,
            },
        });

        invoices.push(invoice);
    }

    console.log(`✅ Created ${invoices.length} invoices`);

    // Generate expenses for last 6 months
    const expenseCategories = ['RENT', 'SALARY', 'UTILITIES', 'RAW_MATERIAL', 'OTHER'] as const;
    const vendors = [
        'Office Landlord',
        'Employee Salaries',
        'Electricity Board',
        'Water Supply',
        'Internet Service Provider',
        'Raw Material Supplier A',
        'Raw Material Supplier B',
        'Office Supplies Store',
        'Transportation Services',
        'Maintenance Services',
    ];

    const expenses = [];

    for (let i = 0; i < 15; i++) {
        const monthsAgo = Math.floor(i / 3);
        const expenseDate = new Date(today);
        expenseDate.setMonth(expenseDate.getMonth() - monthsAgo);
        expenseDate.setDate(Math.floor(Math.random() * 28) + 1);

        const category = expenseCategories[i % expenseCategories.length];
        const amount = Math.floor(Math.random() * 50000) + 10000;
        const gstApplicable = category !== 'SALARY' && Math.random() > 0.3;
        const gstAmount = gstApplicable ? (amount * 18) / 100 : 0;

        const expense = await prisma.expense.create({
            data: {
                userId: user.id,
                vendorName: vendors[i % vendors.length],
                category,
                amount,
                gstAmount,
                gstApplicable,
                expenseDate,
                description: `${category.toLowerCase().replace('_', ' ')} expense`,
            },
        });

        expenses.push(expense);
    }

    console.log(`✅ Created ${expenses.length} expenses`);
    console.log('\n🎉 Database seeding completed successfully!');
    console.log('\n📧 Demo credentials:');
    console.log('   Email: demo@msme.com');
    console.log('   Password: Demo@123');
}

main()
    .catch((e) => {
        console.error('❌ Error seeding database:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

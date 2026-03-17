-- Seed Planning Data for MRP Testing
-- Creates 300 products, 500 order lines, chaotic stock situations

-- Get existing IDs
DO $$
DECLARE
    plant_id UUID := '4b830c88-7f73-40a8-854e-5bb7bc0f8ba2';
    rm_warehouse_id UUID := '59877819-cca9-416d-9894-9819d97e4c32';
    
    -- Material grade IDs
    en8_id UUID := 'a81e6eb5-c734-4dca-b3fa-5682333c5e03';
    en19_id UUID := '7dae16d6-cda8-4eec-b21e-6239a2fb37ab';
    en24_id UUID := '3e944c9a-33df-4d12-8e8c-bf4996023920';
    en31_id UUID := '5b189eaa-2ce4-483c-a4c1-7c01eddd3272';
    en353_id UUID := '49a65fc6-b4a6-4650-84f2-6d6a72e131a3';
    crmo4_id UUID := 'da8430fb-6894-4bec-bf6a-9cd94be0653b';
    aisi4140_id UUID := 'b4225ced-3866-4762-b0e5-87b2bb8055c4';
    
    -- Customer IDs
    ashok_id UUID := 'a2454024-cdac-41b9-80a0-9f64e3c0dc9a';
    tata_id UUID := '46d9949e-d69d-4256-a075-3e09d9bb3bf7';
    deere_id UUID := 'ddfd4fe5-3764-430d-87a9-bdff566ac465';
    cat_id UUID := '7421c089-a45a-46c6-9aa6-6e852e98f2f0';
    bharat_id UUID := 'ea0230dd-1327-4937-896c-f7697e60d41b';
    
    grade_ids UUID[] := ARRAY[en8_id, en19_id, en24_id, en31_id, en353_id, crmo4_id, aisi4140_id];
    customer_ids UUID[] := ARRAY[ashok_id, tata_id, deere_id, cat_id, bharat_id];
    
    i INTEGER;
    product_id UUID;
    so_id UUID;
    jc_id UUID;
    heat_id UUID;
    grade_idx INTEGER;
    cust_idx INTEGER;
    stock_type INTEGER;
    req_qty DECIMAL;
    avail_qty DECIMAL;
BEGIN
    -- Create 300 products
    FOR i IN 1..300 LOOP
        grade_idx := (i % 7) + 1;
        INSERT INTO products (
            id, part_number, part_name, product_type, material_grade_id, plant_id,
            unit_weight, uom, forging_weight, status
        ) VALUES (
            gen_random_uuid(),
            'FRG-' || LPAD(i::text, 4, '0'),
            CASE 
                WHEN i % 10 = 0 THEN 'Crankshaft Forging Type ' || i
                WHEN i % 10 = 1 THEN 'Connecting Rod ' || i
                WHEN i % 10 = 2 THEN 'Steering Knuckle ' || i
                WHEN i % 10 = 3 THEN 'Front Axle Beam ' || i
                WHEN i % 10 = 4 THEN 'Transmission Gear ' || i
                WHEN i % 10 = 5 THEN 'Differential Housing ' || i
                WHEN i % 10 = 6 THEN 'Wheel Hub ' || i
                WHEN i % 10 = 7 THEN 'Tie Rod End ' || i
                WHEN i % 10 = 8 THEN 'Control Arm ' || i
                ELSE 'Universal Joint ' || i
            END,
            'FORGING',
            grade_ids[grade_idx],
            plant_id,
            (0.5 + random() * 25)::decimal(10,3),
            'KG',
            (1 + random() * 30)::decimal(10,3),
            'ACTIVE'
        );
    END LOOP;
    
    RAISE NOTICE 'Created 300 products';
END $$;

-- Create 20 Sales Orders with 300+ lines
DO $$
DECLARE
    plant_id UUID := '4b830c88-7f73-40a8-854e-5bb7bc0f8ba2';
    customer_ids UUID[] := ARRAY[
        'a2454024-cdac-41b9-80a0-9f64e3c0dc9a',
        '46d9949e-d69d-4256-a075-3e09d9bb3bf7',
        'ddfd4fe5-3764-430d-87a9-bdff566ac465',
        '7421c089-a45a-46c6-9aa6-6e852e98f2f0',
        'ea0230dd-1327-4937-896c-f7697e60d41b'
    ];
    statuses TEXT[] := ARRAY['PENDING', 'CONFIRMED', 'IN_PROGRESS'];
    priorities TEXT[] := ARRAY['LOW', 'MEDIUM', 'HIGH', 'URGENT'];
    
    so_id UUID;
    product_rec RECORD;
    i INTEGER;
    line_num INTEGER;
    cust_idx INTEGER;
BEGIN
    FOR i IN 1..20 LOOP
        so_id := gen_random_uuid();
        cust_idx := (i % 5) + 1;
        
        INSERT INTO sales_orders (
            id, order_number, plant_id, customer_id, order_date, 
            required_date, status, priority, total_amount
        ) VALUES (
            so_id,
            'SO-2024-' || LPAD(i::text, 4, '0'),
            plant_id,
            customer_ids[cust_idx],
            CURRENT_DATE - (random() * 30)::integer,
            CURRENT_DATE + (7 + random() * 60)::integer,
            statuses[(i % 3) + 1],
            priorities[(i % 4) + 1],
            (50000 + random() * 500000)::decimal(15,2)
        );
        
        -- Add 15-20 lines per order
        line_num := 0;
        FOR product_rec IN 
            SELECT id, part_number FROM products 
            ORDER BY random() 
            LIMIT (15 + (random() * 5)::integer)
        LOOP
            line_num := line_num + 1;
            INSERT INTO sales_order_lines (
                id, sales_order_id, line_number, product_id,
                quantity, unit_price, line_total, status
            ) VALUES (
                gen_random_uuid(),
                so_id,
                line_num,
                product_rec.id,
                (50 + random() * 500)::integer,
                (100 + random() * 2000)::decimal(15,2),
                (5000 + random() * 100000)::decimal(15,2),
                CASE WHEN random() > 0.3 THEN 'PENDING' ELSE 'CONFIRMED' END
            );
        END LOOP;
    END LOOP;
    
    RAISE NOTICE 'Created 20 sales orders with lines';
END $$;

-- Create 50 Job Cards with varied statuses
DO $$
DECLARE
    plant_id UUID := '4b830c88-7f73-40a8-854e-5bb7bc0f8ba2';
    customer_ids UUID[] := ARRAY[
        'a2454024-cdac-41b9-80a0-9f64e3c0dc9a',
        '46d9949e-d69d-4256-a075-3e09d9bb3bf7',
        'ddfd4fe5-3764-430d-87a9-bdff566ac465',
        '7421c089-a45a-46c6-9aa6-6e852e98f2f0',
        'ea0230dd-1327-4937-896c-f7697e60d41b'
    ];
    statuses TEXT[] := ARRAY['PENDING', 'IN_PROGRESS', 'PENDING', 'IN_PROGRESS', 'PENDING'];
    priorities TEXT[] := ARRAY['LOW', 'MEDIUM', 'HIGH', 'URGENT'];
    
    jc_id UUID;
    product_rec RECORD;
    i INTEGER;
    cust_idx INTEGER;
BEGIN
    FOR i IN 1..50 LOOP
        cust_idx := (i % 5) + 1;
        
        SELECT id, material_grade_id INTO product_rec 
        FROM products ORDER BY random() LIMIT 1;
        
        INSERT INTO job_cards (
            id, job_card_number, plant_id, product_id, customer_id,
            material_grade_id, order_quantity, status, priority,
            scheduled_start_date, scheduled_end_date
        ) VALUES (
            gen_random_uuid(),
            'JC-2024-' || LPAD(i::text, 4, '0'),
            plant_id,
            product_rec.id,
            customer_ids[cust_idx],
            product_rec.material_grade_id,
            (100 + random() * 1000)::integer,
            statuses[(i % 5) + 1],
            priorities[(i % 4) + 1],
            CURRENT_DATE + (random() * 14)::integer,
            CURRENT_DATE + (14 + random() * 30)::integer
        );
    END LOOP;
    
    RAISE NOTICE 'Created 50 job cards';
END $$;

-- Create Heat Numbers with chaotic stock (30% full, 40% partial, 30% none)
DO $$
DECLARE
    rm_warehouse_id UUID := '59877819-cca9-416d-9894-9819d97e4c32';
    grade_ids UUID[] := ARRAY[
        'a81e6eb5-c734-4dca-b3fa-5682333c5e03',
        '7dae16d6-cda8-4eec-b21e-6239a2fb37ab',
        '3e944c9a-33df-4d12-8e8c-bf4996023920',
        '5b189eaa-2ce4-483c-a4c1-7c01eddd3272',
        '49a65fc6-b4a6-4650-84f2-6d6a72e131a3',
        'da8430fb-6894-4bec-bf6a-9cd94be0653b',
        'b4225ced-3866-4762-b0e5-87b2bb8055c4'
    ];
    qc_statuses TEXT[] := ARRAY['APPROVED', 'APPROVED', 'APPROVED', 'PENDING', 'REJECTED'];
    
    heat_id UUID;
    i INTEGER;
    grade_idx INTEGER;
    stock_scenario INTEGER;
    received_wt DECIMAL;
    available_wt DECIMAL;
BEGIN
    FOR i IN 1..100 LOOP
        grade_idx := (i % 7) + 1;
        stock_scenario := (random() * 100)::integer;
        
        -- Determine stock amounts based on chaos scenario
        IF stock_scenario < 30 THEN
            -- Full stock
            received_wt := 2000 + random() * 8000;
            available_wt := received_wt * (0.7 + random() * 0.3);
        ELSIF stock_scenario < 70 THEN
            -- Partial stock
            received_wt := 1000 + random() * 3000;
            available_wt := received_wt * (0.1 + random() * 0.4);
        ELSE
            -- Very low or no stock
            received_wt := 500 + random() * 1000;
            available_wt := received_wt * random() * 0.1;
        END IF;
        
        heat_id := gen_random_uuid();
        
        INSERT INTO heat_numbers (
            id, heat_number, material_grade_id, supplier_id,
            received_date, received_weight, available_weight,
            qc_status, warehouse_id,
            carbon_actual, manganese_actual, silicon_actual,
            phosphorus_actual, sulphur_actual
        ) VALUES (
            heat_id,
            'HT-2024-' || LPAD(i::text, 4, '0'),
            grade_ids[grade_idx],
            NULL,
            CURRENT_DATE - (random() * 90)::integer,
            received_wt::decimal(15,3),
            available_wt::decimal(15,3),
            qc_statuses[(i % 5) + 1],
            rm_warehouse_id,
            (0.15 + random() * 0.35)::decimal(6,4),
            (0.5 + random() * 1.0)::decimal(6,4),
            (0.15 + random() * 0.25)::decimal(6,4),
            (0.01 + random() * 0.03)::decimal(6,4),
            (0.01 + random() * 0.03)::decimal(6,4)
        );
    END LOOP;
    
    RAISE NOTICE 'Created 100 heat numbers with chaotic stock';
END $$;

-- Create Inventory Stock entries per material grade
DO $$
DECLARE
    rm_warehouse_id UUID := '59877819-cca9-416d-9894-9819d97e4c32';
    grade_ids UUID[] := ARRAY[
        'a81e6eb5-c734-4dca-b3fa-5682333c5e03',
        '7dae16d6-cda8-4eec-b21e-6239a2fb37ab',
        '3e944c9a-33df-4d12-8e8c-bf4996023920',
        '5b189eaa-2ce4-483c-a4c1-7c01eddd3272',
        '49a65fc6-b4a6-4650-84f2-6d6a72e131a3',
        'da8430fb-6894-4bec-bf6a-9cd94be0653b',
        'b4225ced-3866-4762-b0e5-87b2bb8055c4'
    ];
    
    i INTEGER;
    stock_scenario INTEGER;
    avail_qty DECIMAL;
BEGIN
    FOR i IN 1..7 LOOP
        stock_scenario := (random() * 100)::integer;
        
        IF stock_scenario < 30 THEN
            avail_qty := 5000 + random() * 15000;
        ELSIF stock_scenario < 70 THEN
            avail_qty := 500 + random() * 2000;
        ELSE
            avail_qty := random() * 200;
        END IF;
        
        INSERT INTO inventory_stock (
            id, warehouse_id, material_grade_id,
            item_type, available_quantity, reserved_quantity,
            reorder_level, uom
        ) VALUES (
            gen_random_uuid(),
            rm_warehouse_id,
            grade_ids[i],
            'RAW_MATERIAL',
            avail_qty::decimal(15,3),
            (avail_qty * random() * 0.3)::decimal(15,3),
            (1000 + random() * 2000)::decimal(15,3),
            'KG'
        );
    END LOOP;
    
    RAISE NOTICE 'Created inventory stock for 7 grades';
END $$;

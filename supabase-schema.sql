-- Snooker Club Management System - Supabase Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Custom types
CREATE TYPE table_status AS ENUM ('free', 'occupied', 'reserved', 'maintenance');
CREATE TYPE session_status AS ENUM ('active', 'paused', 'completed', 'cancelled');
CREATE TYPE payment_method AS ENUM ('cash', 'upi', 'card', 'wallet');
CREATE TYPE payment_status AS ENUM ('pending', 'partial', 'paid', 'refunded');
CREATE TYPE user_role AS ENUM ('owner', 'admin', 'staff');
CREATE TYPE menu_category AS ENUM ('snacks', 'beverages', 'food', 'other');
CREATE TYPE table_type AS ENUM ('snooker', 'pool', 'billiards');

-- Clubs table
CREATE TABLE clubs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    address TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    hourly_rate DECIMAL(10,2) NOT NULL DEFAULT 200,
    currency TEXT NOT NULL DEFAULT 'INR',
    timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
    tables_count INTEGER NOT NULL DEFAULT 6,
    opening_time TIME NOT NULL DEFAULT '10:00',
    closing_time TIME NOT NULL DEFAULT '23:00',
    logo_url TEXT,
    primary_color TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tables table
CREATE TABLE tables (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    club_id UUID NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
    number INTEGER NOT NULL,
    name TEXT,
    type table_type NOT NULL DEFAULT 'snooker',
    status table_status NOT NULL DEFAULT 'free',
    hourly_rate DECIMAL(10,2),
    current_session_id UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(club_id, number)
);

-- Menu items table
CREATE TABLE menu_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    club_id UUID NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    category menu_category NOT NULL DEFAULT 'snacks',
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    image_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Sessions table
CREATE TABLE sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    club_id UUID NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
    table_id UUID NOT NULL REFERENCES tables(id) ON DELETE CASCADE,
    session_number TEXT NOT NULL,
    status session_status NOT NULL DEFAULT 'active',
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    paused_at TIMESTAMPTZ,
    resumed_at TIMESTAMPTZ,
    ended_at TIMESTAMPTZ,
    duration_minutes INTEGER NOT NULL DEFAULT 0,
    hourly_rate DECIMAL(10,2) NOT NULL,
    table_charge DECIMAL(10,2) NOT NULL DEFAULT 0,
    snack_charge DECIMAL(10,2) NOT NULL DEFAULT 0,
    total_charge DECIMAL(10,2) NOT NULL DEFAULT 0,
    payment_method payment_method,
    payment_status payment_status NOT NULL DEFAULT 'pending',
    notes TEXT,
    created_by UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Session items table
CREATE TABLE session_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
    menu_item_id UUID NOT NULL REFERENCES menu_items(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    added_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    added_by UUID NOT NULL
);

-- Bills table
CREATE TABLE bills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    club_id UUID NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
    session_id UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
    bill_number TEXT NOT NULL,
    table_charge DECIMAL(10,2) NOT NULL,
    snack_charge DECIMAL(10,2) NOT NULL,
    discount DECIMAL(10,2) NOT NULL DEFAULT 0,
    tax DECIMAL(10,2) NOT NULL DEFAULT 0,
    total DECIMAL(10,2) NOT NULL,
    payment_method payment_method NOT NULL,
    payment_status payment_status NOT NULL DEFAULT 'pending',
    paid_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
    change_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
    printed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Daily reports table
CREATE TABLE daily_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    date DATE NOT NULL,
    club_id UUID NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
    total_sessions INTEGER NOT NULL DEFAULT 0,
    total_table_revenue DECIMAL(10,2) NOT NULL DEFAULT 0,
    total_snack_revenue DECIMAL(10,2) NOT NULL DEFAULT 0,
    total_discount DECIMAL(10,2) NOT NULL DEFAULT 0,
    total_tax DECIMAL(10,2) NOT NULL DEFAULT 0,
    total_revenue DECIMAL(10,2) NOT NULL DEFAULT 0,
    cash_revenue DECIMAL(10,2) NOT NULL DEFAULT 0,
    upi_revenue DECIMAL(10,2) NOT NULL DEFAULT 0,
    card_revenue DECIMAL(10,2) NOT NULL DEFAULT 0,
    wallet_revenue DECIMAL(10,2) NOT NULL DEFAULT 0,
    avg_session_duration DECIMAL(10,2) NOT NULL DEFAULT 0,
    peak_hour TEXT,
    table_utilization JSONB NOT NULL DEFAULT '{}',
    top_selling_items JSONB NOT NULL DEFAULT '[]',
    generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(date, club_id)
);

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    club_id UUID NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    name TEXT NOT NULL,
    role user_role NOT NULL DEFAULT 'staff',
    avatar_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    last_login TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Club settings table
CREATE TABLE club_settings (
    club_id UUID PRIMARY KEY REFERENCES clubs(id) ON DELETE CASCADE,
    default_hourly_rate DECIMAL(10,2) NOT NULL DEFAULT 200,
    fifteen_min_increment_rate DECIMAL(10,2) NOT NULL DEFAULT 50,
    tax_percentage DECIMAL(5,2) NOT NULL DEFAULT 0,
    currency TEXT NOT NULL DEFAULT 'INR',
    auto_print_bill BOOLEAN NOT NULL DEFAULT FALSE,
    require_payment_on_close BOOLEAN NOT NULL DEFAULT TRUE,
    session_timeout_minutes INTEGER NOT NULL DEFAULT 0,
    enable_reservations BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_tables_club_id ON tables(club_id);
CREATE INDEX idx_tables_status ON tables(status);
CREATE INDEX idx_sessions_club_id ON sessions(club_id);
CREATE INDEX idx_sessions_table_id ON sessions(table_id);
CREATE INDEX idx_sessions_status ON sessions(status);
CREATE INDEX idx_sessions_started_at ON sessions(started_at);
CREATE INDEX idx_session_items_session_id ON session_items(session_id);
CREATE INDEX idx_bills_club_id ON bills(club_id);
CREATE INDEX idx_bills_session_id ON bills(session_id);
CREATE INDEX idx_bills_created_at ON bills(created_at);
CREATE INDEX idx_daily_reports_club_id ON daily_reports(club_id);
CREATE INDEX idx_daily_reports_date ON daily_reports(date);
CREATE INDEX idx_users_club_id ON users(club_id);
CREATE INDEX idx_menu_items_club_id ON menu_items(club_id);

-- RLS Policies
ALTER TABLE clubs ENABLE ROW LEVEL SECURITY;
ALTER TABLE tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE bills ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE club_settings ENABLE ROW LEVEL SECURITY;

-- Clubs: users can only see their own club
CREATE POLICY "Users can view their club" ON clubs
    FOR SELECT USING (id IN (SELECT club_id FROM users WHERE id = auth.uid()));

-- Tables: users can only see tables from their club
CREATE POLICY "Users can view club tables" ON tables
    FOR SELECT USING (club_id IN (SELECT club_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Users can update club tables" ON tables
    FOR UPDATE USING (club_id IN (SELECT club_id FROM users WHERE id = auth.uid()));

-- Menu items: users can only see items from their club
CREATE POLICY "Users can view club menu" ON menu_items
    FOR SELECT USING (club_id IN (SELECT club_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Users can manage club menu" ON menu_items
    FOR ALL USING (club_id IN (SELECT club_id FROM users WHERE id = auth.uid()));

-- Sessions: users can only see sessions from their club
CREATE POLICY "Users can view club sessions" ON sessions
    FOR SELECT USING (club_id IN (SELECT club_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Users can manage club sessions" ON sessions
    FOR ALL USING (club_id IN (SELECT club_id FROM users WHERE id = auth.uid()));

-- Session items: users can only see items from their club's sessions
CREATE POLICY "Users can view club session items" ON session_items
    FOR SELECT USING (session_id IN (SELECT id FROM sessions WHERE club_id IN (SELECT club_id FROM users WHERE id = auth.uid())));

CREATE POLICY "Users can manage club session items" ON session_items
    FOR ALL USING (session_id IN (SELECT id FROM sessions WHERE club_id IN (SELECT club_id FROM users WHERE id = auth.uid())));

-- Bills: users can only see bills from their club
CREATE POLICY "Users can view club bills" ON bills
    FOR SELECT USING (club_id IN (SELECT club_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Users can manage club bills" ON bills
    FOR ALL USING (club_id IN (SELECT club_id FROM users WHERE id = auth.uid()));

-- Daily reports: users can only see reports from their club
CREATE POLICY "Users can view club reports" ON daily_reports
    FOR SELECT USING (club_id IN (SELECT club_id FROM users WHERE id = auth.uid()));

-- Users: users can only see users from their club
CREATE POLICY "Users can view club users" ON users
    FOR SELECT USING (club_id IN (SELECT club_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Users can update own profile" ON users
    FOR UPDATE USING (id = auth.uid());

-- Club settings: users can only see settings from their club
CREATE POLICY "Users can view club settings" ON club_settings
    FOR SELECT USING (club_id IN (SELECT club_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Admins can update club settings" ON club_settings
    FOR UPDATE USING (club_id IN (SELECT club_id FROM users WHERE id = auth.uid() AND role IN ('owner', 'admin')));

-- Functions for business logic

-- Calculate session charge based on duration and hourly rate
-- First hour = full rate, then 15-min increments at 1/4 hourly rate
CREATE OR REPLACE FUNCTION calculate_session_charge(p_duration_minutes INTEGER, p_hourly_rate DECIMAL)
RETURNS DECIMAL AS $$
DECLARE
    charge DECIMAL := 0;
BEGIN
    IF p_duration_minutes <= 60 THEN
        charge := p_hourly_rate;
    ELSE
        charge := p_hourly_rate;
        charge := charge + (CEIL((p_duration_minutes - 60) / 15.0) * (p_hourly_rate / 4));
    END IF;
    RETURN charge;
END;
$$ LANGUAGE plpgsql;

-- Get dashboard stats for a club
CREATE OR REPLACE FUNCTION get_dashboard_stats(p_club_id UUID)
RETURNS TABLE (
    free_tables INTEGER,
    occupied_tables INTEGER,
    reserved_tables INTEGER,
    maintenance_tables INTEGER,
    active_sessions INTEGER,
    today_revenue DECIMAL,
    today_sessions INTEGER,
    avg_session_duration DECIMAL
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(*) FILTER (WHERE t.status = 'free')::INTEGER,
        COUNT(*) FILTER (WHERE t.status = 'occupied')::INTEGER,
        COUNT(*) FILTER (WHERE t.status = 'reserved')::INTEGER,
        COUNT(*) FILTER (WHERE t.status = 'maintenance')::INTEGER,
        COUNT(*) FILTER (WHERE s.status IN ('active', 'paused'))::INTEGER,
        COALESCE(SUM(b.total) FILTER (WHERE b.created_at >= CURRENT_DATE), 0)::DECIMAL,
        COUNT(*) FILTER (WHERE s.started_at >= CURRENT_DATE AND s.status = 'completed')::INTEGER,
        COALESCE(AVG(s.duration_minutes) FILTER (WHERE s.started_at >= CURRENT_DATE AND s.status = 'completed'), 0)::DECIMAL
    FROM tables t
    LEFT JOIN sessions s ON s.table_id = t.id AND s.started_at >= CURRENT_DATE
    LEFT JOIN bills b ON b.session_id = s.id
    WHERE t.club_id = p_club_id;
END;
$$ LANGUAGE plpgsql;

-- Generate daily report for a club
CREATE OR REPLACE FUNCTION generate_daily_report(p_club_id UUID, p_date DATE)
RETURNS JSONB AS $$
DECLARE
    report_data JSONB;
BEGIN
    -- Calculate all metrics for the day
    WITH day_sessions AS (
        SELECT s.*, b.total, b.payment_method, b.paid_amount
        FROM sessions s
        LEFT JOIN bills b ON b.session_id = s.id
        WHERE s.club_id = p_club_id 
        AND s.started_at >= p_date 
        AND s.started_at < p_date + INTERVAL '1 day'
        AND s.status = 'completed'
    ),
    day_items AS (
        SELECT si.*, mi.name, mi.category
        FROM session_items si
        JOIN menu_items mi ON mi.id = si.menu_item_id
        JOIN sessions s ON s.id = si.session_id
        WHERE s.club_id = p_club_id 
        AND s.started_at >= p_date 
        AND s.started_at < p_date + INTERVAL '1 day'
        AND s.status = 'completed'
    ),
    table_stats AS (
        SELECT 
            t.id as table_id,
            t.number,
            COUNT(s.id) as sessions,
            COALESCE(SUM(s.duration_minutes), 0) as duration,
            COALESCE(SUM(b.total), 0) as revenue
        FROM tables t
        LEFT JOIN sessions s ON s.table_id = t.id 
            AND s.started_at >= p_date 
            AND s.started_at < p_date + INTERVAL '1 day'
            AND s.status = 'completed'
        LEFT JOIN bills b ON b.session_id = s.id
        WHERE t.club_id = p_club_id
        GROUP BY t.id, t.number
    ),
    item_stats AS (
        SELECT 
            mi.id as item_id,
            mi.name,
            SUM(si.quantity) as quantity,
            SUM(si.total_price) as revenue
        FROM menu_items mi
        JOIN session_items si ON si.menu_item_id = mi.id
        JOIN sessions s ON s.id = si.session_id
        WHERE s.club_id = p_club_id 
        AND s.started_at >= p_date 
        AND s.started_at < p_date + INTERVAL '1 day'
        AND s.status = 'completed'
        GROUP BY mi.id, mi.name
        ORDER BY revenue DESC
        LIMIT 10
    ),
    payment_stats AS (
        SELECT 
            payment_method,
            SUM(paid_amount) as revenue
        FROM bills
        WHERE club_id = p_club_id 
        AND created_at >= p_date 
        AND created_at < p_date + INTERVAL '1 day'
        GROUP BY payment_method
    ),
    peak_hour_calc AS (
        SELECT 
            EXTRACT(HOUR FROM started_at AT TIME ZONE 'Asia/Kolkata') as hour,
            COUNT(*) as session_count
        FROM sessions
        WHERE club_id = p_club_id 
        AND started_at >= p_date 
        AND started_at < p_date + INTERVAL '1 day'
        AND status = 'completed'
        GROUP BY hour
        ORDER BY session_count DESC
        LIMIT 1
    )
    SELECT jsonb_build_object(
        'date', p_date,
        'club_id', p_club_id,
        'total_sessions', COUNT(*)::INTEGER,
        'total_table_revenue', COALESCE(SUM(table_charge), 0)::DECIMAL,
        'total_snack_revenue', COALESCE(SUM(snack_charge), 0)::DECIMAL,
        'total_discount', COALESCE(SUM(discount), 0)::DECIMAL,
        'total_tax', COALESCE(SUM(tax), 0)::DECIMAL,
        'total_revenue', COALESCE(SUM(total), 0)::DECIMAL,
        'cash_revenue', COALESCE(SUM(total) FILTER (WHERE payment_method = 'cash'), 0)::DECIMAL,
        'upi_revenue', COALESCE(SUM(total) FILTER (WHERE payment_method = 'upi'), 0)::DECIMAL,
        'card_revenue', COALESCE(SUM(total) FILTER (WHERE payment_method = 'card'), 0)::DECIMAL,
        'wallet_revenue', COALESCE(SUM(total) FILTER (WHERE payment_method = 'wallet'), 0)::DECIMAL,
        'avg_session_duration', COALESCE(AVG(duration_minutes), 0)::DECIMAL,
        'peak_hour', (SELECT hour::TEXT FROM peak_hour_calc),
        'table_utilization', (
            SELECT jsonb_object_agg(table_id, jsonb_build_object(
                'sessions', sessions,
                'duration', duration,
                'revenue', revenue
            )) FROM table_stats
        ),
        'top_selling_items', (
            SELECT jsonb_agg(jsonb_build_object(
                'item_id', item_id,
                'name', name,
                'quantity', quantity,
                'revenue', revenue
            )) FROM item_stats
        )
    ) INTO report_data
    FROM day_sessions;

    -- Upsert the report
    INSERT INTO daily_reports (
        date, club_id, total_sessions, total_table_revenue, total_snack_revenue,
        total_discount, total_tax, total_revenue, cash_revenue, upi_revenue,
        card_revenue, wallet_revenue, avg_session_duration, peak_hour,
        table_utilization, top_selling_items
    ) VALUES (
        p_date, p_club_id,
        (report_data->>'total_sessions')::INTEGER,
        (report_data->>'total_table_revenue')::DECIMAL,
        (report_data->>'total_snack_revenue')::DECIMAL,
        (report_data->>'total_discount')::DECIMAL,
        (report_data->>'total_tax')::DECIMAL,
        (report_data->>'total_revenue')::DECIMAL,
        (report_data->>'cash_revenue')::DECIMAL,
        (report_data->>'upi_revenue')::DECIMAL,
        (report_data->>'card_revenue')::DECIMAL,
        (report_data->>'wallet_revenue')::DECIMAL,
        (report_data->>'avg_session_duration')::DECIMAL,
        report_data->>'peak_hour',
        report_data->'table_utilization',
        report_data->'top_selling_items'
    )
    ON CONFLICT (date, club_id) DO UPDATE SET
        total_sessions = EXCLUDED.total_sessions,
        total_table_revenue = EXCLUDED.total_table_revenue,
        total_snack_revenue = EXCLUDED.total_snack_revenue,
        total_discount = EXCLUDED.total_discount,
        total_tax = EXCLUDED.total_tax,
        total_revenue = EXCLUDED.total_revenue,
        cash_revenue = EXCLUDED.cash_revenue,
        upi_revenue = EXCLUDED.upi_revenue,
        card_revenue = EXCLUDED.card_revenue,
        wallet_revenue = EXCLUDED.wallet_revenue,
        avg_session_duration = EXCLUDED.avg_session_duration,
        peak_hour = EXCLUDED.peak_hour,
        table_utilization = EXCLUDED.table_utilization,
        top_selling_items = EXCLUDED.top_selling_items,
        generated_at = NOW();

    RETURN report_data;
END;
$$ LANGUAGE plpgsql;

-- Close day - generate report and lock sessions
CREATE OR REPLACE FUNCTION close_day(p_club_id UUID, p_date DATE)
RETURNS BOOLEAN AS $$
BEGIN
    -- Generate the daily report
    PERFORM generate_daily_report(p_club_id, p_date);
    
    -- Cancel any active/paused sessions from previous days
    UPDATE sessions
    SET status = 'cancelled', ended_at = NOW()
    WHERE club_id = p_club_id
    AND started_at < p_date
    AND status IN ('active', 'paused');
    
    -- Free up tables
    UPDATE tables
    SET status = 'free', current_session_id = NULL
    WHERE club_id = p_club_id
    AND current_session_id IN (
        SELECT id FROM sessions WHERE club_id = p_club_id AND started_at < p_date
    );
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_clubs_updated_at BEFORE UPDATE ON clubs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tables_updated_at BEFORE UPDATE ON tables
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_menu_items_updated_at BEFORE UPDATE ON menu_items
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sessions_updated_at BEFORE UPDATE ON sessions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bills_updated_at BEFORE UPDATE ON bills
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_club_settings_updated_at BEFORE UPDATE ON club_settings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Demo data insertion (optional)
-- INSERT INTO clubs (name, address, phone, email, hourly_rate, tables_count, opening_time, closing_time)
-- VALUES ('Headquarter Indore', 'Press House 22, Swadesh Bhavan, G1, AB Rd, Malav Anchal, Press Complex, Indore', '+91 99930 45147', 'headquarterindore@example.com', 200, 6, '09:00', '00:00');

-- Grant permissions for anon/authenticated roles
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;
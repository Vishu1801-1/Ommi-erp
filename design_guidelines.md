# Design Guidelines: Enterprise ERP System - Metal Forging

## Design Approach

**Reference-Based**: Microsoft Dynamics CRM SaaS aesthetic
**Philosophy**: Professional enterprise data-first design with sophisticated visual hierarchy

**Core Principles**:
- Information density with breathing room
- Enterprise credibility through refined minimalism  
- Data visualization as primary UI element
- Consistent patterns across complex workflows
- Subtle depth through glassmorphism and elevation

---

## Typography System

**Font Stack**: 
- Headings: Inter (weights: 600, 700)
- Body: Inter (weights: 400, 500)
- Data/Metrics: JetBrains Mono

**Hierarchy**:
- Module Headers: `text-3xl font-bold` - Page titles
- Section Headers: `text-xl font-semibold` - Card titles, widget headers
- Subsection: `text-lg font-medium` - Form sections, table headers
- Body: `text-base font-normal` - Content, descriptions
- Metrics: `text-4xl font-bold` - KPI numbers
- Labels: `text-sm font-medium` - Form labels, badges
- Captions: `text-xs font-normal` - Metadata, timestamps

---

## Layout System

**Spacing Primitives**: Tailwind units of **4, 6, 8, 12, 16, 24**

**Grid Structure**:
- Container: `max-w-screen-2xl mx-auto px-6`
- Dashboard grids: 12-column responsive (4 cols desktop → 2 tablet → 1 mobile)
- Card spacing: `gap-6` between cards
- Internal padding: `p-6` for cards, `p-8` for major sections
- Form spacing: `gap-4` fields, `gap-8` sections

**Application Shell**:
- Sidebar: `w-64` expanded / `w-16` collapsed, fixed left
- Top navbar: `h-16` fixed with breadcrumbs
- Main content: Fills remaining viewport with `px-6 py-8`
- Module containers: Full width with proper edge spacing

---

## Component Library

### Navigation

**Primary Sidebar**:
- Glassmorphism background with backdrop blur
- Grouped navigation: Operations / Customer / Supply Chain / Quality
- Menu items: Icon + label (expanded), icon-only (collapsed)
- Active state: Left accent border + elevated background
- Hover: Subtle background lift with transition

**Top Navigation Bar**:
- Fixed header with glassmorphism
- Left: Module breadcrumbs with separator icons
- Right: Search, notifications, user profile dropdown
- Height: `h-16` consistent

### Cards

**Standard Cards**:
- Border radius: `rounded-2xl` (16px)
- Padding: `p-6`
- Border: 1px subtle with 50% opacity
- Background: Translucent with `backdrop-blur-xl`
- Shadow: `shadow-lg` at rest, `shadow-xl` on hover
- Transition: `transition-all duration-200`

**KPI Cards**:
- Grid layout: 4 columns desktop
- Large metric: `text-4xl font-bold` with trend indicator
- Label: `text-sm` below metric
- Icon: Top-right corner, 40x40px
- Glassmorphism effect with subtle gradients

**Dashboard Widgets**:
- Header: Title + action button/menu
- Content area with charts/tables
- Footer: Metadata or quick actions
- Minimum height: `min-h-[320px]` for consistency

### Buttons

**Primary** (Violet accent):
- Border radius: `rounded-xl` (12px)
- Padding: `px-6 py-3`
- Font: `text-sm font-medium`
- Glow effect on hover (subtle)
- Height: `h-10` standard

**Secondary**:
- Outlined style with border
- Glassmorphism background
- Same dimensions as primary

**Ghost**:
- Transparent background
- Hover: Elevated muted background
- For secondary actions

**Hero/Image Overlay Buttons**:
- Backdrop blur on background
- No custom hover states (inherit button defaults)
- High contrast text

### Form Elements

**Input Fields**:
- Height: `h-10` (40px)
- Border radius: `rounded-lg` (8px)
- Glassmorphism background with blur
- Focus: Ring effect in accent color
- Label: `text-sm font-medium mb-2`

**Select Dropdowns**:
- Match input styling
- Chevron icon: Right-aligned
- Dropdown menu: Glassmorphism with elevation

**Checkboxes/Radio**:
- Size: 20x20px
- Border radius: `rounded-md` (checkbox), `rounded-full` (radio)
- Checked state: Accent fill with white checkmark

### Data Display

**Tables**:
- Sticky header with glassmorphism
- Row height: `h-12` for scanability
- Alternating row backgrounds (subtle)
- Column headers: `text-sm font-medium`
- Cell padding: `px-4 py-3`
- Border radius: `rounded-2xl` on container
- Hover row: Elevated background

**Badges/Status Pills**:
- Border radius: `rounded-full`
- Padding: `px-3 py-1`
- Font: `text-xs font-medium`
- Color-coded by status (success, warning, error, info)

**Charts**:
- Transparent backgrounds with grid lines
- Accent colors for primary data
- Gradient fills for area charts
- Tooltips: Glassmorphism cards
- Legends: Clean horizontal layout

### Dialogs/Modals

**Modal Container**:
- Border radius: `rounded-2xl`
- Backdrop: Blurred overlay (80% opacity)
- Shadow: `shadow-2xl`
- Max width: `max-w-2xl` standard
- Padding: `p-8`
- Close button: Circular, top-right

**Overlay Backdrop**:
- `backdrop-blur-sm`
- Dark overlay for contrast

---

## Dashboard Patterns

**KPI Overview Section**:
- 4-column grid of metric cards
- Each card: Large number + label + trend + icon
- Real-time updates with smooth transitions

**Gantt Charts (APS Module)**:
- Full-width timeline view
- Color-coded task bars by status/resource
- Zoom controls: Top-right toolbar
- Constraint indicators: Badge overlays

**Production Status (MES Module)**:
- Status cards with progress bars
- Alert badges for warnings/errors
- Real-time update indicators (pulsing dots)

**Quality Dashboards**:
- Chart-heavy layouts (line, bar, scatter)
- Defect trend visualizations
- Compliance status cards

---

## Animations

**Minimal Motion**:
- All transitions: `transition-all duration-200`
- Hover effects: Elevation change only (no scale)
- Modal entry: Fade + subtle slide up
- Loading states: Skeleton screens with subtle pulse
- No distracting animations during data updates

**Focus States**:
- Ring with accent color
- Offset: 2px
- Visible on all interactive elements

---

## Navigation Architecture

**Module Organization**:
- Operations: APS, MES, Equipment
- Customer: CRM, Sales Orders
- Supply Chain: Inventory, Procurement
- Quality: QC, Analytics

**Breadcrumb Pattern**:
- Module → Sub-module → Current view
- Separator: `/` or chevron icon
- Clickable parents for navigation

---

## Images

**Hero Images**: Not applicable for this enterprise ERP application - focus on data dashboards

**Icon Set**: Lucide icons for consistency
- Navigation: 24x24px
- Cards: 40x40px  
- Buttons: 20x20px
- Table actions: 16x16px

**Illustrations**: Use for empty states and onboarding
- Minimalist line art style
- Accent color highlights
- Placed centrally in empty containers

---

## Professional Standards

**Accessibility**:
- WCAG AA compliance
- Keyboard navigation throughout
- Focus indicators on all interactive elements
- Sufficient text contrast on dark backgrounds

**Responsive Breakpoints**:
- Desktop: 1280px+ (4-column grids)
- Tablet: 768px-1279px (2-column grids)
- Mobile: <768px (single column stacks)

**Performance**:
- Use system fonts as fallback
- Lazy load chart libraries
- Optimize glassmorphism for performance

---

This design system delivers a sophisticated enterprise SaaS experience inspired by Microsoft Dynamics CRM, optimized for data-dense manufacturing workflows with professional visual polish.
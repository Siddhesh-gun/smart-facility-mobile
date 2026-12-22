import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
from pptx.dml.color import RGBColor

def create_presentation():
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)

    # Color Palette
    C_BG = RGBColor(11, 17, 32)         # #0B1120 Deep Midnight
    C_CARD_BG = RGBColor(23, 33, 56)    # #172138 Card background
    C_CARD_BORDER = RGBColor(38, 55, 92)# Border
    C_CYAN = RGBColor(56, 189, 248)     # #38BDF8 Electric Cyan
    C_BLUE = RGBColor(14, 116, 144)     # Darker Cyan/Blue
    C_WHITE = RGBColor(255, 255, 255)
    C_GRAY_LIGHT = RGBColor(203, 213, 225) # Slate 300
    C_GRAY_MUTED = RGBColor(148, 163, 184) # Slate 400
    C_GREEN = RGBColor(16, 185, 129)    # Emerald 500
    C_AMBER = RGBColor(245, 158, 11)    # Amber 500
    C_RED = RGBColor(239, 68, 68)       # Red 500

    def apply_background(slide):
        bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(13.333), Inches(7.5))
        bg.fill.solid()
        bg.fill.fore_color.rgb = C_BG
        bg.line.fill.background()
        return bg

    def add_header(slide, category, title, subtitle=None):
        # Category pill
        pill = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(0.5), Inches(2.8), Inches(0.35))
        pill.fill.solid()
        pill.fill.fore_color.rgb = RGBColor(20, 40, 75)
        pill.line.color.rgb = C_CYAN
        pill.line.width = Pt(1)
        tf = pill.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = category.upper()
        p.font.size = Pt(11)
        p.font.bold = True
        p.font.color.rgb = C_CYAN
        p.alignment = PP_ALIGN.CENTER

        # Title
        tb = slide.shapes.add_textbox(Inches(0.8), Inches(0.9), Inches(11.7), Inches(0.8))
        tf = tb.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = title
        p.font.size = Pt(26)
        p.font.bold = True
        p.font.color.rgb = C_WHITE

        if subtitle:
            p2 = tf.add_paragraph()
            p2.text = subtitle
            p2.font.size = Pt(13)
            p2.font.color.rgb = C_GRAY_MUTED

    def add_card(slide, left, top, width, height, title="", border_color=C_CARD_BORDER):
        card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
        card.fill.solid()
        card.fill.fore_color.rgb = C_CARD_BG
        card.line.color.rgb = border_color
        card.line.width = Pt(1.2)
        
        if title:
            # Title inside card
            tb = slide.shapes.add_textbox(left + Inches(0.2), top + Inches(0.15), width - Inches(0.4), Inches(0.45))
            tf = tb.text_frame
            tf.word_wrap = True
            p = tf.paragraphs[0]
            p.text = title
            p.font.size = Pt(14)
            p.font.bold = True
            p.font.color.rgb = C_CYAN
        return card

    # ==========================================
    # SLIDE 1: Title / Cover
    # ==========================================
    s1 = prs.slides.add_slide(prs.slide_layouts[6])
    apply_background(s1)

    # Accent decorative background band
    band = s1.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(6.6), Inches(13.333), Inches(0.9))
    band.fill.solid()
    band.fill.fore_color.rgb = RGBColor(15, 23, 42)
    band.line.color.rgb = C_CYAN
    band.line.width = Pt(1)

    # Logo if available
    logo_path = os.path.abspath("assets/images/rios_india.png")
    if os.path.exists(logo_path):
        s1.shapes.add_picture(logo_path, Inches(0.8), Inches(0.9), height=Inches(1.0))

    # Badge Pill
    badge = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(2.2), Inches(3.6), Inches(0.4))
    badge.fill.solid()
    badge.fill.fore_color.rgb = RGBColor(23, 45, 80)
    badge.line.color.rgb = C_CYAN
    badge.line.width = Pt(1.5)
    tf = badge.text_frame
    p = tf.paragraphs[0]
    p.text = "INDUSTRIAL INTELLIGENCE & SAFETY"
    p.font.size = Pt(11)
    p.font.bold = True
    p.font.color.rgb = C_CYAN
    p.alignment = PP_ALIGN.CENTER

    # Main Title
    tb_title = s1.shapes.add_textbox(Inches(0.8), Inches(2.7), Inches(11.5), Inches(1.8))
    tf = tb_title.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "RIOS CONNECT"
    p.font.size = Pt(46)
    p.font.bold = True
    p.font.color.rgb = C_WHITE

    p2 = tf.add_paragraph()
    p2.text = "Real-Time Industrial Operations, AI Vision Surveillance & Safety Command Suite"
    p2.font.size = Pt(20)
    p2.font.color.rgb = C_CYAN

    # 4 Pillar Highlights on Cover
    pillars = [
        ("AI CCTV Analytics", "Perimeter & Intrusion Alerts", C_CYAN),
        ("Safety & PPE Vision", "Automated Helmet/Vest Audits", C_GREEN),
        ("Emergency Muster", "Real-Time Assembly Roll-Call", C_AMBER),
        ("Digital Gate Logistics", "Visitor & Transport Verification", C_CYAN)
    ]
    for i, (p_title, p_sub, col) in enumerate(pillars):
        left_pos = Inches(0.8 + i * 2.95)
        c = add_card(s1, left_pos, Inches(4.7), Inches(2.8), Inches(1.5), border_color=col)
        tb_p = s1.shapes.add_textbox(left_pos + Inches(0.15), Inches(4.8), Inches(2.5), Inches(1.3))
        tf_p = tb_p.text_frame
        tf_p.word_wrap = True
        pt1 = tf_p.paragraphs[0]
        pt1.text = p_title
        pt1.font.size = Pt(13)
        pt1.font.bold = True
        pt1.font.color.rgb = col
        pt2 = tf_p.add_paragraph()
        pt2.text = p_sub
        pt2.font.size = Pt(10)
        pt2.font.color.rgb = C_GRAY_LIGHT

    # Footer
    tb_foot = s1.shapes.add_textbox(Inches(0.8), Inches(6.75), Inches(11.5), Inches(0.5))
    tf_f = tb_foot.text_frame
    pf = tf_f.paragraphs[0]
    pf.text = "Developed by Rajyug Solutions  |  Microservices Architecture  |  Cross-Platform Mobile & Web Suite"
    pf.font.size = Pt(12)
    pf.font.color.rgb = C_GRAY_MUTED

    # ==========================================
    # SLIDE 2: Problem Statement / Industry Challenges
    # ==========================================
    s2 = prs.slides.add_slide(prs.slide_layouts[6])
    apply_background(s2)
    add_header(s2, "Industry Challenges", "Operational Vulnerabilities in Modern Industrial Facilities", "Critical blindspots that threaten worker life, compliance, and plant continuity")

    challenges = [
        ("01", "CCTV Surveillance Blind Spots", 
         "Human guards cannot actively monitor 20+ video feeds simultaneously, causing delayed incident responses and overlooked intrusion risks.",
         C_RED),
        ("02", "PPE & Workplace Hazards",
         "Manual safety checks miss dangerous violations (missing helmets/vests). Undetected sparks and small fires can escalate within minutes.",
         C_AMBER),
        ("03", "Chaos During Crisis Evacuations",
         "Fire alarms trigger emergency assembly, but manual paper roll calls take 30+ minutes, leaving managers blind to who is trapped inside.",
         C_RED),
        ("04", "Vulnerable Paper Gate Logs",
         "Paper-based visitor logbooks and gate passes provide zero real-time visibility, lack photo verification, and allow unauthorized vehicle access.",
         C_AMBER)
    ]

    for i, (num, h_title, h_desc, col) in enumerate(challenges):
        left_pos = Inches(0.8 + i * 2.95)
        add_card(s2, left_pos, Inches(1.9), Inches(2.8), Inches(4.5), border_color=col)
        
        # Number badge
        nb = s2.shapes.add_textbox(left_pos + Inches(0.15), Inches(2.05), Inches(2.5), Inches(0.6))
        tf_n = nb.text_frame
        pn = tf_n.paragraphs[0]
        pn.text = num
        pn.font.size = Pt(28)
        pn.font.bold = True
        pn.font.color.rgb = col
        
        tb_c = s2.shapes.add_textbox(left_pos + Inches(0.15), Inches(2.7), Inches(2.5), Inches(3.4))
        tf_c = tb_c.text_frame
        tf_c.word_wrap = True
        p1 = tf_c.paragraphs[0]
        p1.text = h_title
        p1.font.size = Pt(14)
        p1.font.bold = True
        p1.font.color.rgb = C_WHITE
        
        p2 = tf_c.add_paragraph()
        p2.text = "\n" + h_desc
        p2.font.size = Pt(11)
        p2.font.color.rgb = C_GRAY_LIGHT

    # Bottom summary callout
    bot_card = s2.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(6.55), Inches(11.7), Inches(0.65))
    bot_card.fill.solid()
    bot_card.fill.fore_color.rgb = RGBColor(30, 20, 20)
    bot_card.line.color.rgb = C_RED
    bot_card.line.width = Pt(1)
    tf_b = bot_card.text_frame
    p_b = tf_b.paragraphs[0]
    p_b.text = "Key Metric: Unplanned downtime and safety incidents cost industrial enterprises over $50B globally each year."
    p_b.font.size = Pt(12)
    p_b.font.bold = True
    p_b.font.color.rgb = C_WHITE
    p_b.alignment = PP_ALIGN.CENTER

    # ==========================================
    # SLIDE 3: The Solution – RIOS Connect Platform Overview
    # ==========================================
    s3 = prs.slides.add_slide(prs.slide_layouts[6])
    apply_background(s3)
    add_header(s3, "Executive Solution", "RIOS Connect: Unified Industrial Command Ecosystem", "Transforming plant operations through intelligent Computer Vision, IoT, and Mobile Automation")

    # Left Column: Strategic Vision
    add_card(s3, Inches(0.8), Inches(1.9), Inches(5.6), Inches(5.1), "The Intelligent Operations Framework")
    tb_left = s3.shapes.add_textbox(Inches(1.0), Inches(2.4), Inches(5.2), Inches(4.3))
    tf_l = tb_left.text_frame
    tf_l.word_wrap = True

    pts_vision = [
        ("Automated Intelligence First:", " Replaces subjective human vigilance with 24/7 neural networks analyzing camera streams simultaneously."),
        ("Zero-Latency Crisis Response:", " Detects muster point arrivals, headcounts, and hazard triggers in sub-second intervals."),
        ("Seamless Multi-Tenant Ecosystem:", " Supports plant managers, HSE inspectors, gate security, and corporate directors under one unified portal."),
        ("Omnichannel Incident Escalation:", " Integrates instant WhatsApp & SMS dispatches via Twilio for immediate hazard action.")
    ]
    for i, (bold_txt, regular_txt) in enumerate(pts_vision):
        p = tf_l.paragraphs[0] if i == 0 else tf_l.add_paragraph()
        p.text = "• "
        p.font.size = Pt(12)
        p.font.color.rgb = C_CYAN
        run1 = p.add_run()
        run1.text = bold_txt
        run1.font.bold = True
        run1.font.color.rgb = C_WHITE
        run2 = p.add_run()
        run2.text = regular_txt + "\n"
        run2.font.color.rgb = C_GRAY_LIGHT

    # Right Column: 3 Core Pillars
    sol_pillars = [
        ("Real-Time AI Vision", "Intrusion, crowd gathering, door monitoring, and automated evidentiary snapshot recording.", C_CYAN),
        ("Life Safety & Muster Evacuation", "Automated PPE audits (helmets & vests), flame/smoke alerts, and live headcount reconciliation at emergency assembly points.", C_GREEN),
        ("Workforce & Perimeter Logistics", "Biometric attendance tracking, present employee directory, and digitized QR/photo visitor & transport passes.", C_AMBER)
    ]
    for i, (t, d, col) in enumerate(sol_pillars):
        top_pos = Inches(1.9 + i * 1.75)
        add_card(s3, Inches(6.8), top_pos, Inches(5.7), Inches(1.6), border_color=col)
        tb_r = s3.shapes.add_textbox(Inches(7.0), top_pos + Inches(0.15), Inches(5.3), Inches(1.3))
        tf_r = tb_r.text_frame
        tf_r.word_wrap = True
        p1 = tf_r.paragraphs[0]
        p1.text = t
        p1.font.size = Pt(14)
        p1.font.bold = True
        p1.font.color.rgb = col
        p2 = tf_r.add_paragraph()
        p2.text = d
        p2.font.size = Pt(11)
        p2.font.color.rgb = C_GRAY_LIGHT

    # ==========================================
    # SLIDE 4: Microservices Architecture
    # ==========================================
    s4 = prs.slides.add_slide(prs.slide_layouts[6])
    apply_background(s4)
    add_header(s4, "System Architecture", "Resilient Decoupled Microservices Ecosystem", "Independent Node.js services communicating via REST APIs with high-availability PostgreSQL")

    services = [
        ("Auth & IAM Service", "Port 8701", "JWT authentication, session security, multi-role access control (Admin, Officer, Operator).", C_CYAN),
        ("Attendance Microservice", "Port 8602", "Daily employee & labour logs, present/absent counters, department metrics.", C_GREEN),
        ("AI CCTV Surveillance", "Port 8702", "RTSP camera stream routing, intrusion detection, evidence snapshot archive.", C_CYAN),
        ("Safety Detection AI", "Port 8708", "PPE helmet & vest compliance, fire/smoke classification, automated violation alerts.", C_RED),
        ("Assembly / Muster Service", "Port 8709", "Real-time emergency muster point roll call, missing personnel tracking.", C_AMBER),
        ("Visitor & Transport Service", "Port 8707", "Digital visitor passes, driver manifests, vehicle logistics and gate approval audits.", C_GREEN),
        ("Assembly Instruction Service", "Port 8730", "SOP compliance, digital manufacturing instructions, and incident metrics.", C_CYAN),
        ("PostgreSQL Database Layer", "Port 5432", "High-performance centralized relational schema for multi-facility operations.", C_BLUE)
    ]

    for i, (s_name, s_port, s_desc, col) in enumerate(services):
        row = i // 4
        col_idx = i % 4
        left_pos = Inches(0.8 + col_idx * 2.95)
        top_pos = Inches(1.9 + row * 2.6)
        
        add_card(s4, left_pos, top_pos, Inches(2.8), Inches(2.4), border_color=col)
        
        tb_s = s4.shapes.add_textbox(left_pos + Inches(0.15), top_pos + Inches(0.15), Inches(2.5), Inches(2.1))
        tf_s = tb_s.text_frame
        tf_s.word_wrap = True
        
        p1 = tf_s.paragraphs[0]
        p1.text = s_name
        p1.font.size = Pt(13)
        p1.font.bold = True
        p1.font.color.rgb = C_WHITE
        
        p_port = tf_s.add_paragraph()
        p_port.text = s_port
        p_port.font.size = Pt(11)
        p_port.font.bold = True
        p_port.font.color.rgb = col
        
        p2 = tf_s.add_paragraph()
        p2.text = s_desc
        p2.font.size = Pt(10)
        p2.font.color.rgb = C_GRAY_LIGHT

    # ==========================================
    # SLIDE 5: Module 1 – AI CCTV Surveillance
    # ==========================================
    s5 = prs.slides.add_slide(prs.slide_layouts[6])
    apply_background(s5)
    add_header(s5, "Vision Analytics", "AI CCTV Surveillance & Intrusion Detection", "Transforming static camera feeds into active perimeter defense and behavioral awareness")

    # Left Card
    add_card(s5, Inches(0.8), Inches(1.9), Inches(6.8), Inches(5.1), "Core Capabilities")
    tb_cctv = s5.shapes.add_textbox(Inches(1.0), Inches(2.4), Inches(6.4), Inches(4.3))
    tf_c = tb_cctv.text_frame
    tf_c.word_wrap = True

    cctv_features = [
        ("Unauthorized Access Detection:", " Deep learning models detect intruders in restricted zones like manager cabins, electrical rooms, and perimeter boundaries."),
        ("Crowd Gathering Detection:", " Detects sudden crowd formation or unauthorized worker assemblies in critical corridors."),
        ("Door Open / Close Audits:", " Real-time sensors and vision algorithms alert when secure access doors remain open or breached."),
        ("Evidentiary Snapshot Archive:", " High-resolution camera captures with bounding boxes are saved on-premises with microsecond timestamps for compliance and forensics.")
    ]
    for i, (bold_txt, reg_txt) in enumerate(cctv_features):
        p = tf_c.paragraphs[0] if i == 0 else tf_c.add_paragraph()
        p.text = "• "
        p.font.size = Pt(12)
        p.font.color.rgb = C_CYAN
        run1 = p.add_run()
        run1.text = bold_txt
        run1.font.bold = True
        run1.font.color.rgb = C_WHITE
        run2 = p.add_run()
        run2.text = reg_txt + "\n"
        run2.font.color.rgb = C_GRAY_LIGHT

    # Right side: Image or feature cards
    cctv_img = os.path.abspath("assets/images/cctv_bg.png")
    if os.path.exists(cctv_img):
        s5.shapes.add_picture(cctv_img, Inches(8.0), Inches(1.9), width=Inches(4.5), height=Inches(3.2))

    # Metric box below image
    add_card(s5, Inches(8.0), Inches(5.3), Inches(4.5), Inches(1.7), "Live Monitoring Highlights", C_CYAN)
    tb_m = s5.shapes.add_textbox(Inches(8.2), Inches(5.8), Inches(4.1), Inches(1.0))
    tf_m = tb_m.text_frame
    p_m1 = tf_m.paragraphs[0]
    p_m1.text = "⚡ Sub-second edge inference time\n🔒 100% on-premise local video storage\n📡 Multi-premise camera grouping & health monitoring"
    p_m1.font.size = Pt(11)
    p_m1.font.color.rgb = C_GRAY_LIGHT

    # ==========================================
    # SLIDE 6: Module 2 – AI Safety Detection & PPE Compliance
    # ==========================================
    s6 = prs.slides.add_slide(prs.slide_layouts[6])
    apply_background(s6)
    add_header(s6, "Workplace Safety", "AI Safety Detection & PPE Compliance", "Active neural networks continuously protecting human life against industrial hazards")

    add_card(s6, Inches(0.8), Inches(1.9), Inches(6.8), Inches(5.1), "Key Safety Modules")
    tb_safety = s6.shapes.add_textbox(Inches(1.0), Inches(2.4), Inches(6.4), Inches(4.3))
    tf_s = tb_safety.text_frame
    tf_s.word_wrap = True

    safety_features = [
        ("PPE Inspection Engine:", " Validates mandatory safety helmets/hard hats and high-visibility vests across work zones in real-time."),
        ("Hazard & Fire Alerting:", " Computer vision algorithms trained on smoke particles and flames detect early flare-ups before smoke alarms trigger."),
        ("Twilio WhatsApp & SMS Escalations:", " Automated instant dispatches sent to safety managers' phones with location tags and violation descriptions."),
        ("Compliance Analytics & Curves:", " Comprehensive reporting tracking daily, weekly, and monthly PPE compliance percentages across contractor teams.")
    ]
    for i, (bold_txt, reg_txt) in enumerate(safety_features):
        p = tf_s.paragraphs[0] if i == 0 else tf_s.add_paragraph()
        p.text = "• "
        p.font.size = Pt(12)
        p.font.color.rgb = C_GREEN
        run1 = p.add_run()
        run1.text = bold_txt
        run1.font.bold = True
        run1.font.color.rgb = C_WHITE
        run2 = p.add_run()
        run2.text = reg_txt + "\n"
        run2.font.color.rgb = C_GRAY_LIGHT

    safety_img = os.path.abspath("assets/images/safety_bg.png")
    if os.path.exists(safety_img):
        s6.shapes.add_picture(safety_img, Inches(8.0), Inches(1.9), width=Inches(4.5), height=Inches(3.2))

    add_card(s6, Inches(8.0), Inches(5.3), Inches(4.5), Inches(1.7), "Zero-Tolerance Safety Policy", C_GREEN)
    tb_m = s6.shapes.add_textbox(Inches(8.2), Inches(5.8), Inches(4.1), Inches(1.0))
    tf_m = tb_m.text_frame
    p_m1 = tf_m.paragraphs[0]
    p_m1.text = "🚨 Real-time alert feed with severity tags\n📲 Direct WhatsApp incident notification\n📊 Exportable audit logs for ISO / OSHA compliance"
    p_m1.font.size = Pt(11)
    p_m1.font.color.rgb = C_GRAY_LIGHT

    # ==========================================
    # SLIDE 7: Module 3 – Emergency Assembly Point & Muster Roll Call
    # ==========================================
    s7 = prs.slides.add_slide(prs.slide_layouts[6])
    apply_background(s7)
    add_header(s7, "Life Safety Response", "Emergency Assembly Point & Muster Roll-Call", "Ensuring every single life is accounted for during fire drills and hazardous evacuations")

    add_card(s7, Inches(0.8), Inches(1.9), Inches(6.8), Inches(5.1), "Crisis Muster Management")
    tb_ass = s7.shapes.add_textbox(Inches(1.0), Inches(2.4), Inches(6.4), Inches(4.3))
    tf_a = tb_ass.text_frame
    tf_a.word_wrap = True

    assembly_features = [
        ("Automated Muster Roll Call:", " Instantly reconciles total active workforce present on-site against personnel arriving at designated assembly points."),
        ("Missing Personnel Identification:", " Automatically generates a prioritized list of missing workers with department, supervisor, and last known camera location."),
        ("Multi-Point Occupancy Tracking:", " Tracks muster points A, B, C live, preventing overcrowding and ensuring balanced evacuation flow."),
        ("Evacuation Timeline Audits:", " Records exact timestamps from alarm activation to 100% headcount clearance for regulatory compliance.")
    ]
    for i, (bold_txt, reg_txt) in enumerate(assembly_features):
        p = tf_a.paragraphs[0] if i == 0 else tf_a.add_paragraph()
        p.text = "• "
        p.font.size = Pt(12)
        p.font.color.rgb = C_AMBER
        run1 = p.add_run()
        run1.text = bold_txt
        run1.font.bold = True
        run1.font.color.rgb = C_WHITE
        run2 = p.add_run()
        run2.text = reg_txt + "\n"
        run2.font.color.rgb = C_GRAY_LIGHT

    ass_img = os.path.abspath("assets/images/assembly_bg.png")
    if os.path.exists(ass_img):
        s7.shapes.add_picture(ass_img, Inches(8.0), Inches(1.9), width=Inches(4.5), height=Inches(3.2))

    add_card(s7, Inches(8.0), Inches(5.3), Inches(4.5), Inches(1.7), "Crisis Decision Support", C_AMBER)
    tb_m = s7.shapes.add_textbox(Inches(8.2), Inches(5.8), Inches(4.1), Inches(1.0))
    tf_m = tb_m.text_frame
    p_m1 = tf_m.paragraphs[0]
    p_m1.text = "⏱️ Headcount verification reduced from 30m to <3m\n📍 Precise missing labour roster for first responders\n🚨 One-touch evacuation drill reporting"
    p_m1.font.size = Pt(11)
    p_m1.font.color.rgb = C_GRAY_LIGHT

    # ==========================================
    # SLIDE 8: Module 4 – Smart Attendance & Workforce Analytics
    # ==========================================
    s8 = prs.slides.add_slide(prs.slide_layouts[6])
    apply_background(s8)
    add_header(s8, "Workforce Intelligence", "Smart Attendance & Employee Analytics", "Real-time visibility into workforce deployment, shifts, and departmental strength")

    add_card(s8, Inches(0.8), Inches(1.9), Inches(6.8), Inches(5.1), "Workforce Management")
    tb_att = s8.shapes.add_textbox(Inches(1.0), Inches(2.4), Inches(6.4), Inches(4.3))
    tf_at = tb_att.text_frame
    tf_at.word_wrap = True

    att_features = [
        ("Real-Time Presence Tracking:", " Live count of registered labour, total present, and absent workforce updated dynamically throughout shifts."),
        ("Granular Department Breakdown:", " Immediate visibility into staffing across Engineering, Quality, Fabrication, Logistics, and Security."),
        ("Present Employee Directory:", " Visual directory showing worker photo, designation, department, contact info, and current status."),
        ("Ghost Worker Elimination:", " Multi-point validation eliminates payroll leakage and proxy check-ins.")
    ]
    for i, (bold_txt, reg_txt) in enumerate(att_features):
        p = tf_at.paragraphs[0] if i == 0 else tf_at.add_paragraph()
        p.text = "• "
        p.font.size = Pt(12)
        p.font.color.rgb = C_CYAN
        run1 = p.add_run()
        run1.text = bold_txt
        run1.font.bold = True
        run1.font.color.rgb = C_WHITE
        run2 = p.add_run()
        run2.text = reg_txt + "\n"
        run2.font.color.rgb = C_GRAY_LIGHT

    att_img = os.path.abspath("assets/images/timesheet_bg.png")
    if os.path.exists(att_img):
        s8.shapes.add_picture(att_img, Inches(8.0), Inches(1.9), width=Inches(4.5), height=Inches(3.2))

    add_card(s8, Inches(8.0), Inches(5.3), Inches(4.5), Inches(1.7), "Productivity & Operations", C_CYAN)
    tb_m = s8.shapes.add_textbox(Inches(8.2), Inches(5.8), Inches(4.1), Inches(1.0))
    tf_m = tb_m.text_frame
    p_m1 = tf_m.paragraphs[0]
    p_m1.text = "📈 Live workforce utilization percentage\n🔍 Searchable employee rosters by name or role\n🏢 Multi-departmental manpower allocation"
    p_m1.font.size = Pt(11)
    p_m1.font.color.rgb = C_GRAY_LIGHT

    # ==========================================
    # SLIDE 9: Module 5 – Digital Visitor & Transport Logistics
    # ==========================================
    s9 = prs.slides.add_slide(prs.slide_layouts[6])
    apply_background(s9)
    add_header(s9, "Perimeter Security", "Digital Visitor & Transport Logistics Management", "Eliminating paper logbooks with digitized passes, driver verification, and vehicle audits")

    add_card(s9, Inches(0.8), Inches(1.9), Inches(6.8), Inches(5.1), "Gate Security Workflows")
    tb_vis = s9.shapes.add_textbox(Inches(1.0), Inches(2.4), Inches(6.4), Inches(4.3))
    tf_v = tb_vis.text_frame
    tf_v.word_wrap = True

    vis_features = [
        ("Digital Visitor Passes:", " Fast check-in/check-out workflow with photo badge capture, host approval, and duration tracking."),
        ("Vehicle Entry Manifests:", " Trucks, commercial logistics, and contractor vehicles logged with plate numbers, purpose, and entry timestamps."),
        ("Driver Authorization:", " Verification of driver credentials, contact details, and assigned delivery unloading bays."),
        ("Full Audit Trail:", " Searchable historical repository of all past visitors, contractors, and transport movements.")
    ]
    for i, (bold_txt, reg_txt) in enumerate(vis_features):
        p = tf_v.paragraphs[0] if i == 0 else tf_v.add_paragraph()
        p.text = "• "
        p.font.size = Pt(12)
        p.font.color.rgb = C_GREEN
        run1 = p.add_run()
        run1.text = bold_txt
        run1.font.bold = True
        run1.font.color.rgb = C_WHITE
        run2 = p.add_run()
        run2.text = reg_txt + "\n"
        run2.font.color.rgb = C_GRAY_LIGHT

    vis_img = os.path.abspath("assets/images/transport_bg.png")
    if os.path.exists(vis_img):
        s9.shapes.add_picture(vis_img, Inches(8.0), Inches(1.9), width=Inches(4.5), height=Inches(3.2))

    add_card(s9, Inches(8.0), Inches(5.3), Inches(4.5), Inches(1.7), "Logistics & Gate Safety", C_GREEN)
    tb_m = s9.shapes.add_textbox(Inches(8.2), Inches(5.8), Inches(4.1), Inches(1.0))
    tf_m = tb_m.text_frame
    p_m1 = tf_m.paragraphs[0]
    p_m1.text = "📋 100% paperless gate operations\n🛡️ Instant verification of driver & vehicle passes\n🕒 Overstay alerts for unauthorized remaining visitors"
    p_m1.font.size = Pt(11)
    p_m1.font.color.rgb = C_GRAY_LIGHT

    # ==========================================
    # SLIDE 10: Module 6 – Person Density & Flow Monitoring
    # ==========================================
    s10 = prs.slides.add_slide(prs.slide_layouts[6])
    apply_background(s10)
    add_header(s10, "Occupancy Intelligence", "Real-Time Person Counting & Density Analytics", "Automated ingress/egress counting and capacity threshold management")

    add_card(s10, Inches(0.8), Inches(1.9), Inches(6.8), Inches(5.1), "Occupancy Intelligence")
    tb_per = s10.shapes.add_textbox(Inches(1.0), Inches(2.4), Inches(6.4), Inches(4.3))
    tf_p = tb_per.text_frame
    tf_p.word_wrap = True

    per_features = [
        ("Bidirectional People Counting:", " Overhead and corridor cameras calculate real-time In-Count and Out-Count with 98%+ accuracy."),
        ("Safe Capacity Thresholds:", " Alerts triggered automatically when zone capacity limits (e.g. 150 persons) are approached or exceeded."),
        ("Live In-Frame Detection:", " Instant detection of active personnel currently in camera view vs total inside facility."),
        ("Space & Layout Optimization:", " Traffic density heatmaps help management optimize pathways, choke points, and emergency exits.")
    ]
    for i, (bold_txt, reg_txt) in enumerate(per_features):
        p = tf_p.paragraphs[0] if i == 0 else tf_p.add_paragraph()
        p.text = "• "
        p.font.size = Pt(12)
        p.font.color.rgb = C_CYAN
        run1 = p.add_run()
        run1.text = bold_txt
        run1.font.bold = True
        run1.font.color.rgb = C_WHITE
        run2 = p.add_run()
        run2.text = reg_txt + "\n"
        run2.font.color.rgb = C_GRAY_LIGHT

    per_img = os.path.abspath("assets/images/person_bg.png")
    if os.path.exists(per_img):
        s10.shapes.add_picture(per_img, Inches(8.0), Inches(1.9), width=Inches(4.5), height=Inches(3.2))

    add_card(s10, Inches(8.0), Inches(5.3), Inches(4.5), Inches(1.7), "Occupancy Benefits", C_CYAN)
    tb_m = s10.shapes.add_textbox(Inches(8.2), Inches(5.8), Inches(4.1), Inches(1.0))
    tf_m = tb_m.text_frame
    p_m1 = tf_m.paragraphs[0]
    p_m1.text = "👥 Prevents hazardous overcrowding in narrow zones\n📊 Historical peak-hour analysis for shift scheduling\n🚨 Automated threshold breach notifications"
    p_m1.font.size = Pt(11)
    p_m1.font.color.rgb = C_GRAY_LIGHT

    # ==========================================
    # SLIDE 11: The Mobile Experience (RIOS Connect App)
    # ==========================================
    s11 = prs.slides.add_slide(prs.slide_layouts[6])
    apply_background(s11)
    add_header(s11, "Mobile Command", "RIOS Connect Mobile Application", "Empowering plant leadership and safety managers with real-time operational control on iOS and Android")

    add_card(s11, Inches(0.8), Inches(1.9), Inches(6.8), Inches(5.1), "Mobile App Features")
    tb_mob = s11.shapes.add_textbox(Inches(1.0), Inches(2.4), Inches(6.4), Inches(4.3))
    tf_m = tb_mob.text_frame
    tf_m.word_wrap = True

    mob_features = [
        ("Executive Dashboard Hub:", " Unified overview of all 7 microservices' real-time connectivity status and plant KPIs."),
        ("Interactive Alert Feed:", " Filter alerts by Category (PPE, Fire, Intrusion, Logistics) with instant evidence review."),
        ("1-Tap Solution Navigation:", " Dedicated interactive modules for CCTV, Safety, Attendance, Transport, Assembly, and People."),
        ("Secure Tokenized Persistence:", " Fast, biometric-ready login with encrypted session tokens and offline resilience.")
    ]
    for i, (bold_txt, reg_txt) in enumerate(mob_features):
        p = tf_m.paragraphs[0] if i == 0 else tf_m.add_paragraph()
        p.text = "• "
        p.font.size = Pt(12)
        p.font.color.rgb = C_CYAN
        run1 = p.add_run()
        run1.text = bold_txt
        run1.font.bold = True
        run1.font.color.rgb = C_WHITE
        run2 = p.add_run()
        run2.text = reg_txt + "\n"
        run2.font.color.rgb = C_GRAY_LIGHT

    dash_img = os.path.abspath("assets/images/dashboard_bg.png")
    if os.path.exists(dash_img):
        s11.shapes.add_picture(dash_img, Inches(8.0), Inches(1.9), width=Inches(4.5), height=Inches(3.2))

    add_card(s11, Inches(8.0), Inches(5.3), Inches(4.5), Inches(1.7), "Cross-Platform Tech", C_CYAN)
    tb_m = s11.shapes.add_textbox(Inches(8.2), Inches(5.8), Inches(4.1), Inches(1.0))
    tf_m = tb_m.text_frame
    p_m1 = tf_m.paragraphs[0]
    p_m1.text = "⚡ Built on React Native & Expo Router\n🎨 Modern dark cyber theme with Tailwind styling\n📱 Native 60 FPS fluidity on tablets and smartphones"
    p_m1.font.size = Pt(11)
    p_m1.font.color.rgb = C_GRAY_LIGHT

    # ==========================================
    # SLIDE 12: Enterprise Security & Reliability
    # ==========================================
    s12 = prs.slides.add_slide(prs.slide_layouts[6])
    apply_background(s12)
    add_header(s12, "Enterprise Grade", "Security, Privacy & Infrastructure Resilience", "Architected from the ground up for strict industrial compliance and 24/7 uptime")

    sec_pillars = [
        ("Role-Based Access (RBAC)", 
         "Granular permission matrices separating Administrators, HSE Officers, Security Guards, and General Managers with scoped API tokens.",
         C_CYAN),
        ("Hybrid Edge & Cloud Architecture",
         "Heavy RTSP video streams and raw frames remain secured inside on-premises networks; only encrypted event metadata is dispatched.",
         C_GREEN),
        ("Process Isolation Resilience",
         "Independent microservices ensure that any routine service restart or update does not impact CCTV, Safety, or Gate operations.",
         C_AMBER),
        ("Automated Failure Recovery",
         "Self-healing port monitors and connection timeouts ensure zero system freeze when network routing or Wi-Fi configurations change.",
         C_CYAN)
    ]

    for i, (t, d, col) in enumerate(sec_pillars):
        left_pos = Inches(0.8 + i * 2.95)
        add_card(s12, left_pos, Inches(1.9), Inches(2.8), Inches(5.1), border_color=col)
        
        tb = s12.shapes.add_textbox(left_pos + Inches(0.15), Inches(2.2), Inches(2.5), Inches(4.5))
        tf = tb.text_frame
        tf.word_wrap = True
        p1 = tf.paragraphs[0]
        p1.text = t
        p1.font.size = Pt(14)
        p1.font.bold = True
        p1.font.color.rgb = col
        p2 = tf.add_paragraph()
        p2.text = "\n" + d
        p2.font.size = Pt(11)
        p2.font.color.rgb = C_GRAY_LIGHT

    # ==========================================
    # SLIDE 13: Business ROI & Measurable Impact
    # ==========================================
    s13 = prs.slides.add_slide(prs.slide_layouts[6])
    apply_background(s13)
    add_header(s13, "Value Proposition", "Measurable Business ROI & Operational Gains", "Delivering hard metrics in risk reduction, compliance confidence, and workflow efficiency")

    roi_stats = [
        ("90%", "Faster Evacuation", "Muster roll-call headcount verified in under 3 minutes compared to 30+ minutes manually.", C_CYAN),
        ("95%+", "PPE Compliance", "Automated computer vision audits ensure continuous helmet and vest wearing rates.", C_GREEN),
        ("100%", "Digital Gate Audit", "Zero paper logbooks with digitized visitor passes, driver manifests, and vehicle tracking.", C_AMBER),
        ("0 sec", "Alert Latency", "Immediate WhatsApp & SMS incident escalation directly to HSE personnel on duty.", C_CYAN)
    ]

    for i, (stat, stitle, sdesc, col) in enumerate(roi_stats):
        left_pos = Inches(0.8 + i * 2.95)
        add_card(s13, left_pos, Inches(1.9), Inches(2.8), Inches(3.2), border_color=col)
        
        tb = s13.shapes.add_textbox(left_pos + Inches(0.15), Inches(2.1), Inches(2.5), Inches(2.8))
        tf = tb.text_frame
        tf.word_wrap = True
        p_stat = tf.paragraphs[0]
        p_stat.text = stat
        p_stat.font.size = Pt(36)
        p_stat.font.bold = True
        p_stat.font.color.rgb = col
        
        p_t = tf.add_paragraph()
        p_t.text = stitle
        p_t.font.size = Pt(13)
        p_t.font.bold = True
        p_t.font.color.rgb = C_WHITE
        
        p_d = tf.add_paragraph()
        p_d.text = "\n" + sdesc
        p_d.font.size = Pt(10)
        p_d.font.color.rgb = C_GRAY_LIGHT

    # Bottom summary
    bot_roi = s13.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(5.4), Inches(11.7), Inches(1.6))
    bot_roi.fill.solid()
    bot_roi.fill.fore_color.rgb = C_CARD_BG
    bot_roi.line.color.rgb = C_CYAN
    bot_roi.line.width = Pt(1.5)
    tf_br = bot_roi.text_frame
    p_b1 = tf_br.paragraphs[0]
    p_b1.text = "Executive Takeaway:"
    p_b1.font.size = Pt(14)
    p_b1.font.bold = True
    p_b1.font.color.rgb = C_CYAN
    p_b2 = tf_br.add_paragraph()
    p_b2.text = "RIOS Connect pays for itself by preventing a single OSHA compliance breach or safety shutdown, while slashing administrative gate and attendance overhead by over 70%."
    p_b2.font.size = Pt(12)
    p_b2.font.color.rgb = C_WHITE

    # ==========================================
    # SLIDE 14: Conclusion & Roadmap (Closing)
    # ==========================================
    s14 = prs.slides.add_slide(prs.slide_layouts[6])
    apply_background(s14)

    # Accent band
    band = s14.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(6.5), Inches(13.333), Inches(1.0))
    band.fill.solid()
    band.fill.fore_color.rgb = RGBColor(15, 23, 42)
    band.line.color.rgb = C_CYAN
    band.line.width = Pt(1)

    # Title
    tb_close = s14.shapes.add_textbox(Inches(0.8), Inches(0.9), Inches(11.7), Inches(1.5))
    tf_cl = tb_close.text_frame
    tf_cl.word_wrap = True
    p_c1 = tf_cl.paragraphs[0]
    p_c1.text = "Future Roadmap & Next Milestones"
    p_c1.font.size = Pt(32)
    p_c1.font.bold = True
    p_c1.font.color.rgb = C_WHITE
    p_c2 = tf_cl.add_paragraph()
    p_c2.text = "Continuously scaling industrial intelligence to meet global safety standards"
    p_c2.font.size = Pt(15)
    p_c2.font.color.rgb = C_CYAN

    roadmap = [
        ("Phase 1: Present", "8 Core Microservices\n• Real-Time Vision Analytics\n• Emergency Muster Roll Call\n• Mobile App & Twilio SMS/WhatsApp\n• Digital Visitor & Gate Passes", C_GREEN),
        ("Phase 2: Near Term", "Edge NPU Acceleration\n• On-camera embedded inference\n• Thermal imaging heatmaps\n• Automated license plate recognition (ALPR)\n• Shift roster optimization AI", C_CYAN),
        ("Phase 3: Long Term", "Autonomous Patrols & Digital Twin\n• Autonomous drone yard surveillance\n• 3D digital twin plant occupancy model\n• Multi-plant cloud federation & enterprise ERP sync", C_AMBER)
    ]

    for i, (r_title, r_body, col) in enumerate(roadmap):
        left_pos = Inches(0.8 + i * 3.95)
        add_card(s14, left_pos, Inches(2.6), Inches(3.7), Inches(3.6), border_color=col)
        tb_r = s14.shapes.add_textbox(left_pos + Inches(0.2), Inches(2.8), Inches(3.3), Inches(3.2))
        tf_r = tb_r.text_frame
        tf_r.word_wrap = True
        pr1 = tf_r.paragraphs[0]
        pr1.text = r_title
        pr1.font.size = Pt(15)
        pr1.font.bold = True
        pr1.font.color.rgb = col
        pr2 = tf_r.add_paragraph()
        pr2.text = "\n" + r_body
        pr2.font.size = Pt(11)
        pr2.font.color.rgb = C_GRAY_LIGHT

    # Contact in footer
    tb_foot2 = s14.shapes.add_textbox(Inches(0.8), Inches(6.65), Inches(11.7), Inches(0.7))
    tf_f2 = tb_foot2.text_frame
    pf2 = tf_f2.paragraphs[0]
    pf2.text = "Thank You!  |  Rajyug Solutions  |  Questions & Demonstration Discussion"
    pf2.font.size = Pt(13)
    pf2.font.bold = True
    pf2.font.color.rgb = C_WHITE

    output_path = os.path.abspath("RIOS_Connect_Presentation.pptx")
    prs.save(output_path)
    print(f"Presentation successfully created at: {output_path}")
    return output_path

if __name__ == "__main__":
    create_presentation()

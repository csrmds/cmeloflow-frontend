export type UserRole = "client" | "service" | "admin";

export interface JwtPayload {
	user_id: number;
	user_role: UserRole;
	client_id: number;
	iat?: number;
	exp?: number;
}

export interface Client {
	id: number;
	name: string | null;
	email: string | null;
	instagram_id: string | null;
	instagram_username: string | null;
	instagram_name: string | null;
	instagram_photo: string | null;
	// whatsapp_number: string | null;
	status: string | null;
	about: string | null;
	created_at: string | null;
	update_at: string | null;
}

export interface ClientPhone {
	id: number;
	client_id: number;
	phone_number: string;
	label: string | null;
	role: "ai" | "human";
	is_primary: number | boolean;
	active: number | boolean;
	created_at: string | null;
	updated_at: string | null;
}

export interface Lead {
	id: number;
	client_id: number;
	instagram_scoped_userid: string | null;
	instagram_username: string | null;
	name: string | null;
	whatsapp_number: string | null;
	email: string | null;
	source: string | null;
	stage_id: number | null;
	stage_position: number;
	human_handover: number;
	notes: string | null;
	created_at: string | null;
	updated_at: string | null;
}

export type StageKind = "open" | "won" | "lost";

export interface LeadStage {
	id: number;
	client_id: number;
	name: string;
	color: string | null;
	position: number;
	kind: StageKind;
	is_default: number | boolean;
	leads_count?: number;
}

export interface BoardLead {
	id: number;
	name: string | null;
	whatsapp_number: string | null;
	email: string | null;
	instagram_username: string | null;
	source: string | null;
	human_handover: string | number | null;
	notes: string | null;
	stage_id: number | null;
	stage_position: number;
	stage_changed_at: string | null;
	created_at: string | null;
	updated_at: string | null;
}

export interface BoardStage {
	id: number;
	name: string;
	color: string | null;
	position: number;
	kind: StageKind;
	is_default: number | boolean;
	leads: BoardLead[];
	hidden_count?: number;
}

export type BoardPeriod = "7" | "30" | "90" | "all";

export interface BoardData {
	stages: BoardStage[];
	days: number | null;
}

export interface ClientLeadView {
	client_id: number;
	client_name: string | null;
	client_instagram_id: string | null;
	client_instagram_username: string | null;
	client_whatsapp_number: string | null;
	lead_id: number;
	lead_name: string | null;
	lead_instagram_scoped_userid: string | null;
	lead_instagram_username: string | null;
	lead_whatsapp_number: string | null;
	lead_email: string | null;
	lead_stage_id: number | null;
	lead_stage_name: string | null;
	lead_stage_kind: StageKind | null;
	lead_source: string | null;
	lead_human_handover: string | number | null;
	lead_updated_at: string | null;
	lead_created_at: string | null;
}

export type ProductType = "produto" | "servico";

export interface Product {
	id: number;
	client_id: number;
	name: string;
	description: string | null;
	price: number | string | null;
	type: ProductType | string | null;
	requires_scheduling: number | null;
	duration_minutes: number | null;
	active: number | boolean;
	keywords: string | null;
	created_at: string | null;
	updated_at: string | null;
	client_name?: string | null;
	//whatsapp_number?: string | null;
}

export type SaleStatus = "open" | "finalized" | "cancelled";

export type PaymentMethod =
	| "pix"
	| "dinheiro"
	| "cartao_credito"
	| "cartao_debito"
	| "boleto"
	| "transferencia"
	| "outro";

export interface SaleItem {
	id: number;
	product_id: number | null;
	description: string;
	quantity: number;
	unit_price_cents: number;
	discount_cents: number;
	total_cents: number;
}

export interface Sale {
	id: number;
	client_id: number;
	number: number;
	lead_id: number | null;
	status: SaleStatus;
	source: string | null;
	discount_cents: number;
	total_cents: number;
	currency: string;
	payment_method: PaymentMethod | string | null;
	calendar_event_id: string | null;
	notes: string | null;
	finalized_at: string | null;
	cancelled_at: string | null;
	cancel_reason: string | null;
	created_at: string | null;
	updated_at: string | null;
	lead_name?: string | null;
	lead_whatsapp_number?: string | null;
	client_name?: string | null;
	items_count?: number;
}

export interface SaleDetail extends Sale {
	items: SaleItem[];
}

export interface SaleDashboardRow {
	client_id: number;
	month: string; // yyyy-mm
	source: string;
	sales_count: number;
	revenue_cents: number;
	avg_ticket_cents: number;
}


export interface Workflow {
	id: string
	name: string | null
	description: string | null
	active: string | null
	isArchived: string | null
	tags: TagWorkflow | string | null
	status: string | null
	updatedAt: string | null
	createdAt: string | null
}

export interface TagWorkflow {
	id: string
	name: string | null
	updatedAt: string | null
	createdAt: string | null
}

export interface ApiResponse<Type> {
  success: boolean;
  message: string;
  data: Type;
  error: string | null;
}


//Google Calendar Types
export interface GoogleCalendarDateTime {
	dateTime?: string; // ISO 8601 — presente em eventos com horário definido
	date?: string;      // yyyy-mm-dd — presente em eventos de dia inteiro
	timeZone?: string;
}

export interface GoogleCalendarAttendee {
	email: string;
	displayName?: string;
	responseStatus?: "needsAction" | "declined" | "tentative" | "accepted";
	organizer?: boolean;
	self?: boolean;
}

export interface GoogleCalendarEvent {
	id: string;
	status?: "confirmed" | "tentative" | "cancelled";
	htmlLink?: string;
	summary: string;
	description?: string | null;
	location?: string | null;
	start: GoogleCalendarDateTime;
	end: GoogleCalendarDateTime;
	attendees?: GoogleCalendarAttendee[];
	organizer?: GoogleCalendarOrganizer;
	created?: string;
	updated?: string;
}

// Payload enviado pro backend ao criar/editar (start/end como string, não objeto)
export interface GoogleCalendarEventInput {
	summary: string;
	description?: string;
	start: string; // ISO 8601
	end: string;   // ISO 8601
	attendeeEmail?: string;
	calendarId?: string;
}

export interface GoogleCalendar {
	id: string;
	summary: string;
	primary: boolean;
	accessRole: "owner" | "writer" | "reader" | "freeBusyReader";
	backgroundColor?: string;
}

export interface GoogleCalendarOrganizer {
	email?: string;
	displayName?: string;
	self?: boolean;
}

export interface CalendarStatus {
	connected: boolean;
	status: "not_connected" | "connected" | "error";
	email: string | null;
	error_message?: string;
	default_calendar_id?: string;
}


export interface ChatConversation {
	lead_id: number;
	name: string | null;
	whatsapp_number: string | null;
	human_handover: string | number | null;
	last_body: string | null;
	last_direction: "in" | "out" | null;
	last_at: string | null;
}

export interface ChatMessage {
	id: number;
	direction: "in" | "out";
	sender: "lead" | "client" | "ai";
	body: string;
	status: string;
	error_code?: number | null;
	error_message?: string | null;
	created_at: string | null;
}

export interface MessageTemplate {
	id: string;
	name: string;
	status: "APPROVED" | "PENDING" | "REJECTED" | "PAUSED" | "DISABLED" | string;
	category: "UTILITY" | "MARKETING" | "AUTHENTICATION" | string;
	language: string;
	body: string;
	footer: string | null;
	variables: number;
	rejected_reason: string | null;
}


// WhatsApp (onboarding Embedded Signup / coexistência)
export type WhatsappAccountStatus = "pending_link" | "active" | "disconnected" | "error";

export interface WhatsappPhoneNumber {
	id: number;
	account_id: number;
	phone_number_id: string;
	display_phone_number: string | null;
	verified_name: string | null;
	platform_type: string | null;
	is_on_biz_app: number | boolean | null;
	code_verification_status: string | null;
	client_phone_id: number | null;
}

export interface WhatsappAccount {
	id: number;
	client_id: number | null;
	client_name: string | null;
	waba_id: string;
	owner_business_id: string | null;
	status: WhatsappAccountStatus;
	last_error: string | null;
	onboarded_at: string | null;
	linked_at: string | null;
	created_at: string | null;
	updated_at: string | null;
	phones: WhatsappPhoneNumber[];
}

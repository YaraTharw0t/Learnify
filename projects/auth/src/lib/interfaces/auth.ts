// ==========================================
// 1. واجهات التسجيل والدخول (Login & Register)
// ==========================================

/**
 * [Request Form]
 * البيانات المرسلة للسيرفر عند تسجيل الدخول.
 */
export interface loginform {
	username: string;
	password: string;
	rememberMe: boolean;
}

/**
 * [Request Form]
 * البيانات المرسلة للسيرفر عند تفعيل الحساب الجديد.
 */
export interface ActivateAccountform {
	code: string;
	password: string;
}

/**
 * [Raw Server Response]
 * الرد الخام القادم من السيرفر عند نجاح الـ Login أو الـ Activate Account.
 * يحتوي بداخله على بيانات المستخدم والـ Tokens.
 */
export interface AuthSuccess {
	message: string;
	isSuccess: boolean;
	data: {
		accessToken: string;
		refreshToken: string;
		roles: string[];
	};
	statusCode: number;
	errors: any[];
}

/**
 * [Adapted Response]
 * الرد المُفلتر النظيف الذي يُستخدم داخل مكونات الصفحة (Components).
 * نأخذ منه الـ Tokens فقط لحفظها في المتصفح.
 */
export interface AuthResponse {
	accessToken: string;
	message: string;
	refreshToken: string;
	roles: string[];
}

// ==========================================
// 2. واجهات إعادة تعيين كلمة المرور والـ OTP (Forget Password & OTP)
// ==========================================

/**
 * [Request Form]
 * البيانات المرسلة لطلب كود الـ OTP (الخطوة الأولى لإعادة ضبط الباسورد).
 */
export interface ForgetPasswordForm {
	emailOrId: string;
}

/**
 * [Raw Server Response]
 * الرد الخام من السيرفر لأي خدمة تُرسل كود وتتطلب وقت انتظار لإعادة الإرسال.
 */
export interface AuthOTP {
	message: string;
	isSuccess: boolean;
	data?: {
		retryAfterSeconds?: number;
		message?: string;
	};
	resendTime?: number;
	statusCode?: number;
	errors?: any[];
}

/**
 * [Adapted Response]
 * الرد المُفلتر الذي يصل لصفحة الـ TS للتعامل مع وقت الانتظار ورسالة النجاح.
 */
export interface OTPResponse {
	message: string;
	isSuccess: boolean;
	resendTime?: number; // الوقت المتبقي بالثواني عشان يبعت الـ OTP تاني
}

// ==========================================
// 3. واجهات تأكيد الرمز والعمليات البسيطة (Basic Actions)
// ==========================================

/**
 * [Request Form]
 * البيانات المرسلة لتأكيد صحة كود الـ OTP.
 */
export interface VerifyOTPForm {
	emailOrId: string;
	otp: string;
}

/**
 * [Request Form]
 * البيانات المرسلة لتغيير الباسورد القديم بواحد جديد.
 */
export interface ResetPasswordForm {
	email?: string;
	emailOrId?: string;
	resetToken?: string;
	token?: string;
	newPassword?: string;
}

/**
 * [Raw Server Response]
 * الرد الخام من السيرفر للعمليات التي تعود برسالة نجاح أو فشل فقط (بدون داتا إضافية).
 */
export interface AuthBasic {
	message: string;
	isSuccess: boolean;
	statusCode?: number;
	errors?: any[];
	data?: any;
}

/**
 * [Adapted Response]
 * الرد المُفلتر النظيف لعرض رسائل النجاح أو الفشل للمستخدم في الصفحة.
 */
export interface BasicResponse {
	message: string;
	isSuccess: boolean;
	resetToken?: string;
}
// ==========================================
// 4. واجهات التوكن والخروج (Tokens & Logout)
// ==========================================

/**
 * [Request Form]
 * البيانات المطلوبة لتجديد التوكن.
 */
export interface RefreshTokenForm {
	token?: string;
	refreshToken: string;
}

/**
 * [Request Form]
 * البيانات المطلوبة لتسجيل الخروج من السيستم.
 */
export interface LogoutForm {
	token: string;
	refreshToken?: string;
}

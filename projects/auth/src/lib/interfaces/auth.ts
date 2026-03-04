export interface Auth {

	message: string;
  isSuccess: boolean;
	data: {
    accessToken: string;
    refreshToken: string;
    role: string;
  };
  statusCode: number;
  errors: any[];
}


export interface AuthResponse{
	accessToken: string;
    	message: string;
        	refreshToken: string;




}
export interface ActivateAccountform{
	code: string;
	password: string;
}
export interface loginform {
	username: string;
	password: string;
	rememberMe: boolean;
}


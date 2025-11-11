import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { OtpSendDto } from './dto/otp-send.dto';
import { OtpVerifyDto } from './dto/otp-verify.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { RefreshDto } from './dto/refresh.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'User registration (email or mobile)' })
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  @Post('login')
  @ApiOperation({ summary: 'Login with email/mobile and password' })
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @Post('otp/send')
  @ApiOperation({ summary: 'Send OTP for login or password reset' })
  sendOtp(@Body() dto: OtpSendDto) {
    return this.auth.sendOtp(dto);
  }

  @Post('otp/verify')
  @ApiOperation({ summary: 'Verify OTP and login/register user' })
  verifyOtp(@Body() dto: OtpVerifyDto) {
    return this.auth.verifyOtp(dto);
  }

  @Post('forgot')
  @ApiOperation({ summary: 'Forgot password — request OTP' })
  forgot(@Body() dto: OtpSendDto) {
    return this.auth.forgot(dto);
  }

  @Post('reset')
  @ApiOperation({ summary: 'Reset password using OTP' })
  reset(@Body() dto: ResetPasswordDto) {
    return this.auth.reset(dto);
  }

  @Post('refresh')
  @ApiOperation({ summary: 'Refresh access token using refresh token' })
  refresh(@Body() dto: RefreshDto) {
    return this.auth.refresh(dto.token);
  }
}

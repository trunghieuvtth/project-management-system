import {
  IsEmail,
  IsString,
  MinLength,
  IsOptional,
  IsPhoneNumber,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'nguyenvana@example.com', description: 'Email' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Password123!', description: 'Mật khẩu (tối thiểu 6 ký tự)' })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: 'Nguyễn Văn A', description: 'Họ và tên' })
  @IsString()
  fullName: string;

  @ApiProperty({ example: '0901234567', required: false, description: 'Số điện thoại' })
  @IsOptional()
  @IsPhoneNumber('VN')
  phone?: string;

  @ApiProperty({ example: 'Giảng viên', required: false, description: 'Chức vụ' })
  @IsOptional()
  @IsString()
  position?: string;
}

import { ApiProperty } from "@nestjs/swagger";
import {
  IsEmail,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
} from "class-validator";

export class SignUpDto {
  @ApiProperty({ example: "aria@flutterarena.dev" })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: "StrongPass123!" })
  @IsString()
  @MinLength(6)
  password!: string;

  @ApiProperty({ example: "Aria Vance" })
  @IsString()
  @MinLength(2)
  name!: string;

  @ApiProperty({ example: "UTC", required: false })
  @IsOptional()
  @IsString()
  timezone?: string;
}

export class LoginDto {
  @ApiProperty({ example: "aria@flutterarena.dev" })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: "StrongPass123!" })
  @IsString()
  @MinLength(6)
  password!: string;
}

export class RefreshDto {
  @ApiProperty()
  @IsString()
  refreshToken!: string;
}

export class ConfirmPasswordResetDto {
  @ApiProperty({ example: "aria@fluxa.dev" })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: "123456" })
  @IsString()
  @MinLength(4)
  code!: string;

  @ApiProperty({ example: "NewStrongPass123!" })
  @IsString()
  @MinLength(8)
  newPassword!: string;
}

export class OnboardingDto {
  @ApiProperty({
    enum: [
      "complete_beginner",
      "some_programming",
      "mobile_dev",
      "flutter_intermediate",
    ],
  })
  @IsIn([
    "complete_beginner",
    "some_programming",
    "mobile_dev",
    "flutter_intermediate",
  ])
  experienceLevel!: string;

  @ApiProperty({
    enum: [
      "build_apps",
      "get_job",
      "win_competitions",
      "master_architecture",
    ],
  })
  @IsIn(["build_apps", "get_job", "win_competitions", "master_architecture"])
  learningGoal!: string;

  @ApiProperty({ minimum: 0, maximum: 5 })
  @IsInt()
  @Min(0)
  @Max(5)
  assessmentScore!: number;
}

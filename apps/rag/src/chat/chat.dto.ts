import { IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
export class ChatDto {
  @IsString() @MinLength(1) @MaxLength(500) question!: string;
  @IsOptional() @IsString() @MaxLength(100) chatId?: string;
  @IsOptional() @IsString() @IsIn(['artifact_only', 'related_history']) mode?: 'artifact_only' | 'related_history';
  @IsOptional() @IsString() @MaxLength(100) artifactId?: string;
}
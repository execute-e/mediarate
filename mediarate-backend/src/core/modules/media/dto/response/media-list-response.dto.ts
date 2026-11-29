import { ApiProperty } from '@nestjs/swagger';
import { MediaResponseDto } from './media-response.dto';

export class MediaListResponseDto {
  @ApiProperty({ type: [MediaResponseDto] }) items: MediaResponseDto[];
  @ApiProperty() total: number;
  @ApiProperty() page: number;
  @ApiProperty() limit: number;
  @ApiProperty() totalPages: number;
}

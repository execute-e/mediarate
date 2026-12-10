import { ApiProperty } from '@nestjs/swagger';

export class MediaFactDto {
  @ApiProperty() label: string;
  @ApiProperty() value: string;
}

export class MediaPersonDto {
  @ApiProperty() name: string;
  // * the character an actor plays, or a character's part in the story
  @ApiProperty({ type: String, nullable: true }) role: string | null;
  @ApiProperty({ type: String, nullable: true }) imageUrl: string | null;
}

export class MediaLinkDto {
  @ApiProperty() label: string;
  @ApiProperty() url: string;
}

// * everything is optional in the sources, so empty values are null or []
export class MediaDetailsDto {
  @ApiProperty({ type: String, nullable: true }) tagline: string | null;
  @ApiProperty({ type: String, nullable: true }) originalTitle: string | null;
  // * a wide picture for the page header
  @ApiProperty({ type: String, nullable: true }) backdropUrl: string | null;
  @ApiProperty({ type: [String] }) genres: string[];
  // * label-value pairs, because every media type has its own set of them
  @ApiProperty({ type: [MediaFactDto] }) facts: MediaFactDto[];
  // * actors for movies and TV, characters for manga and light novels
  @ApiProperty({ type: [MediaPersonDto] }) people: MediaPersonDto[];
  @ApiProperty({ type: String, nullable: true }) trailerYoutubeId:
    string | null;
  @ApiProperty({ type: [MediaLinkDto] }) links: MediaLinkDto[];
}

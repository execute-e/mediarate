import {
  LIST_WRITE_THROTTLE,
  SOCIAL_WRITE_THROTTLE,
} from '@/shared/const/throttle.const';
import { Auth } from '@/shared/decorators/auth.decorator';
import { OptionalAuthGuard } from '@/shared/guards/optional-auth.guard';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Request } from 'express';
import {
  GetListItemsQuery,
  GetMyListsQuery,
  GetUserListsQuery,
} from '../dto/request/get-user-lists.dto';
import { SaveUserListDto } from '../dto/request/save-user-list.dto';
import {
  MyUserListsResponseDto,
  UserListItemListResponseDto,
  UserListListResponseDto,
  UserListResponseDto,
} from '../dto/response/user-list-response.dto';
import { UserListService } from '../user-list.service';

@Controller('lists')
export class UserListController {
  public constructor(private readonly listService: UserListService) {}

  @UseGuards(OptionalAuthGuard)
  @Get()
  @ApiOkResponse({ type: UserListListResponseDto })
  public async getPublic(
    @Req() req: Request,
    @Query() query: GetUserListsQuery,
  ): Promise<UserListListResponseDto> {
    return this.listService.getPublic(query, req.user?.userId);
  }

  // * must stay above ':id', otherwise that route would catch it
  @Auth()
  @Get('me')
  @ApiOkResponse({ type: MyUserListsResponseDto })
  public async getMine(
    @Req() req: Request,
    @Query() query: GetMyListsQuery,
  ): Promise<MyUserListsResponseDto> {
    return this.listService.getMine(req.user.userId, query.mediaId);
  }

  // * only your own: there is no way to read someone else's favorites.
  // * also above ':id'
  @Auth()
  @Get('favorites')
  @ApiOkResponse({ type: UserListListResponseDto })
  public async getFavorites(
    @Req() req: Request,
    @Query() query: GetUserListsQuery,
  ): Promise<UserListListResponseDto> {
    return this.listService.getFavorites(req.user.userId, query);
  }

  @UseGuards(OptionalAuthGuard)
  @Get('user/:username')
  @ApiOkResponse({ type: UserListListResponseDto })
  public async getPublicByUser(
    @Req() req: Request,
    @Param('username') username: string,
    @Query() query: GetUserListsQuery,
  ): Promise<UserListListResponseDto> {
    return this.listService.getPublicByUser(username, query, req.user?.userId);
  }

  @UseGuards(OptionalAuthGuard)
  @Get(':id')
  @ApiOkResponse({ type: UserListResponseDto })
  public async getById(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<UserListResponseDto> {
    return this.listService.getById(id, req.user?.userId);
  }

  @UseGuards(OptionalAuthGuard)
  @Get(':id/items')
  @ApiOkResponse({ type: UserListItemListResponseDto })
  public async getItems(
    @Req() req: Request,
    @Param('id') id: string,
    @Query() query: GetListItemsQuery,
  ): Promise<UserListItemListResponseDto> {
    return this.listService.getItems(id, query, req.user?.userId);
  }

  @Auth()
  @Throttle(LIST_WRITE_THROTTLE)
  @Post()
  @ApiCreatedResponse({ type: UserListResponseDto })
  public async create(
    @Req() req: Request,
    @Body() body: SaveUserListDto,
  ): Promise<UserListResponseDto> {
    return this.listService.create(req.user.userId, body);
  }

  @Auth()
  @Throttle(LIST_WRITE_THROTTLE)
  @Put(':id')
  @ApiOkResponse({ type: UserListResponseDto })
  public async update(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() body: SaveUserListDto,
  ): Promise<UserListResponseDto> {
    return this.listService.update(id, req.user.userId, body);
  }

  @Auth()
  @Throttle(LIST_WRITE_THROTTLE)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  public async delete(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<void> {
    await this.listService.delete(id, req.user.userId);
  }

  @Auth()
  @Throttle(LIST_WRITE_THROTTLE)
  @Put(':id/items/:mediaId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  public async addItem(
    @Req() req: Request,
    @Param('id') id: string,
    @Param('mediaId') mediaId: string,
  ): Promise<void> {
    await this.listService.addItem(id, req.user.userId, mediaId);
  }

  @Auth()
  @Throttle(LIST_WRITE_THROTTLE)
  @Delete(':id/items/:mediaId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  public async removeItem(
    @Req() req: Request,
    @Param('id') id: string,
    @Param('mediaId') mediaId: string,
  ): Promise<void> {
    await this.listService.removeItem(id, req.user.userId, mediaId);
  }

  @Auth()
  @Throttle(SOCIAL_WRITE_THROTTLE)
  @Put(':id/like')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  public async addLike(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<void> {
    await this.listService.addReaction('like', req.user.userId, id);
  }

  @Auth()
  @Throttle(SOCIAL_WRITE_THROTTLE)
  @Delete(':id/like')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  public async removeLike(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<void> {
    await this.listService.removeReaction('like', req.user.userId, id);
  }

  @Auth()
  @Throttle(SOCIAL_WRITE_THROTTLE)
  @Put(':id/favorite')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  public async addFavorite(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<void> {
    await this.listService.addReaction('favorite', req.user.userId, id);
  }

  @Auth()
  @Throttle(SOCIAL_WRITE_THROTTLE)
  @Delete(':id/favorite')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  public async removeFavorite(
    @Req() req: Request,
    @Param('id') id: string,
  ): Promise<void> {
    await this.listService.removeReaction('favorite', req.user.userId, id);
  }
}

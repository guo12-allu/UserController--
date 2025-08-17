import { Controller, Get, Param, Res } from '@nestjs/common';
import { Response } from 'express';
import { UserFileService } from './user-files.service';

@Controller('files')
export class UserFileController {
  constructor(private readonly userFileService: UserFileService) {}

  @Get('download/:id/:userId')
  async downloadFile(
    @Param('id') id: string,
    @Param('userId') userId: number,
    @Res() res: Response,
  ) {
    const { buffer, filename, mimeType } =
      await this.userFileService.downloadFile(id, userId);

    res.setHeader('Content-Type', mimeType);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${encodeURIComponent(filename)}"`,
    );
    res.send(buffer);
  }
}

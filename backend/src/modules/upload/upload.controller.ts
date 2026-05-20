import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';

const ALLOWED_MIME = /^image\/(jpeg|jpg|png|webp|gif)$/;
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

function storage() {
  return diskStorage({
    destination: './uploads',
    filename(_req: Request, file: Express.Multer.File, cb) {
      const ext = extname(file.originalname).toLowerCase() || '.jpg';
      const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
      cb(null, name);
    },
  });
}

function imageFilter(
  _req: Request,
  file: Express.Multer.File,
  cb: (err: Error | null, accept: boolean) => void,
) {
  if (!ALLOWED_MIME.test(file.mimetype)) {
    cb(new BadRequestException('Зөвхөн JPEG, PNG, WebP, GIF зураг оруулна уу'), false);
  } else {
    cb(null, true);
  }
}

@Controller('upload')
export class UploadController {
  constructor(private readonly config: ConfigService) {}

  private toUrl(filename: string): string {
    const base = this.config.get<string>('BASE_URL', 'http://localhost:4000');
    return `${base}/uploads/${filename}`;
  }

  @Post('image')
  @UseInterceptors(
    FileInterceptor('file', { storage: storage(), fileFilter: imageFilter, limits: { fileSize: MAX_SIZE } }),
  )
  uploadOne(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('Файл оруулаагүй байна');
    return { url: this.toUrl(file.filename) };
  }

  @Post('images')
  @UseInterceptors(
    FilesInterceptor('files', 10, { storage: storage(), fileFilter: imageFilter, limits: { fileSize: MAX_SIZE } }),
  )
  uploadMany(@UploadedFiles() files: Express.Multer.File[]) {
    if (!files?.length) throw new BadRequestException('Файл оруулаагүй байна');
    return { urls: files.map((f) => this.toUrl(f.filename)) };
  }
}

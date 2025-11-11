import { Catch, ArgumentsHost, ExceptionFilter, HttpException } from '@nestjs/common';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(err: HttpException, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse();
    const status = err.getStatus();
    const payload = err.getResponse();
    res.status(status).json({ success: false, statusCode: status, error: payload });
  }
}

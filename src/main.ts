import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

function parseCorsOrigins(corsOriginsString: string): string[] | boolean {
  if (!corsOriginsString) {
    // ...existing code...
    return true; // Allow all origins if none specified
  }

  const origins = corsOriginsString
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => {
      // Basic URL validation
      try {
        new URL(origin);
        return true;
      } catch {
        // ...existing code...
        return false;
      }
    });

  return origins.length > 0 ? origins : true;
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  // Enable validation
  app.useGlobalPipes(new ValidationPipe());

  // Parse and validate CORS origins
  const corsOriginsString = configService.get<string>('CORS_ORIGINS', '');
  const corsOrigins = parseCorsOrigins(corsOriginsString);
  if (!corsOriginsString) {
    console.warn('No CORS_ORIGINS specified, allowing all origins');
  }

  // Enable CORS
  app.enableCors({
    origin: corsOrigins,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    credentials: true,
  });
  if (Array.isArray(corsOrigins)) {
    console.log(`CORS enabled for origins: ${corsOrigins.join(', ')}`);
  } else {
    console.log('CORS enabled for all origins');
  }

  // Set global prefix
  app.setGlobalPrefix(configService.get('API_PREFIX', 'api'));

  // Swagger setup
  const config = new DocumentBuilder()
    .setTitle('Ubuntu Health API')
    .setDescription('The Ubuntu Health API documentation')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  const port: number = configService.get<number>('PORT', 5000);
  await app.listen(port);
  console.log(`Application is running on: http://localhost:${port}`);
  console.log(
    `Swagger documentation is available at: http://localhost:${port}/docs`,
  );
}
bootstrap();

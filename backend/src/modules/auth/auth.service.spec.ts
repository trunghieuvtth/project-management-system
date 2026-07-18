import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { PrismaService } from '../../common/services/prisma.service';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AuthService, PrismaService],
    }).compile();

    service = module.get<AuthService>(AuthService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('validateUser', () => {
    it('should return user if email and password match', async () => {
      // Mock prisma.user.findUnique
      const mockUser = {
        id: 1,
        email: 'test@example.com',
        password: 'hashedPassword',
        fullName: 'Test User',
        isActive: true,
      };

      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(mockUser);
      const result = await service.validateUser('test@example.com', 'hashedPassword');
      expect(result).toEqual({
        id: mockUser.id,
        email: mockUser.email,
        fullName: mockUser.fullName,
        role: mockUser.role,
      });
    });

    it('should return null if user not found', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(null);
      const result = await service.validateUser('nonexistent@example.com', 'password');
      expect(result).toBeNull();
    });

    it('should return null if password does not match', async () => {
      const mockUser = {
        id: 1,
        email: 'test@example.com',
        password: 'correctHash',
        fullName: 'Test User',
        isActive: true,
      };

      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(mockUser);
      const result = await service.validateUser('test@example.com', 'wrongPassword');
      expect(result).toBeNull();
    });
  });

  describe('login', () => {
    it('should return tokens if validation succeeds', async () => {
      const mockUser = {
        id: 1,
        email: 'test@example.com',
        password: 'hashedPassword',
        fullName: 'Test User',
        role: 'USER',
        isActive: true,
      };

      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(mockUser);

      const result = await service.login('test@example.com', 'hashedPassword');
      expect(result).toHaveProperty('access_token');
      expect(result).toHaveProperty('refresh_token');
      expect(result).toHaveProperty('user');
    });
  });
});

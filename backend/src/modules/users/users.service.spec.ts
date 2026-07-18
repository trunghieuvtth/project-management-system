import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { AuthGuard } from '@nestjs/passport';
import { UsersService } from './users.service';
import { PrismaService } from '../common/services/prisma.service';

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UsersService, PrismaService, JwtService],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return array of users', async () => {
      const mockUsers = [
        { id: 1, email: 'user1@example.com', fullName: 'User 1' },
        { id: 2, email: 'user2@example.com', fullName: 'User 2' },
      ];

      jest.spyOn(PrismaService.prototype, '$queryRawUnsafe').mockResolvedValue(mockUsers);

      const result = await service.findAll();
      expect(result).toHaveLength(2);
      expect(result[0]).toMatchObject(mockUsers[0]);
    });
  });

  describe('findOne', () => {
    it('should return user by id', async () => {
      const mockUser = { id: 1, email: 'user1@example.com', fullName: 'User 1' };

      jest.spyOn(PrismaService.prototype, '$queryRawUnsafe').mockResolvedValue(mockUser);

      const result = await service.findOne(1);
      expect(result).toMatchObject(mockUser);
    });

    it('should throw NotFoundException if user not found', async () => {
      jest.spyOn(PrismaService.prototype, '$queryRawUnsafe').mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow();
    });
  });

  describe('create', () => {
    it('should create a new user', async () => {
      const createUserDto = {
        email: 'new@example.com',
        password: 'password123',
        fullName: 'New User',
        role: 'USER',
      };

      const mockCreatedUser = {
        id: 3,
        ...createUserDto,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      jest.spyOn(PrismaService.prototype, '$queryRawUnsafe').mockResolvedValue(mockCreatedUser);

      const result = await service.create(createUserDto);
      expect(result).toMatchObject(mockCreatedUser);
    });
  });

  describe('update', () => {
    it('should update user', async () => {
      const updateUserDto = { fullName: 'Updated Name' };
      const mockUpdatedUser = { id: 1, ...updateUserDto };

      jest.spyOn(PrismaService.prototype, '$queryRawUnsafe').mockResolvedValue(mockUpdatedUser);

      const result = await service.update(1, updateUserDto);
      expect(result).toMatchObject(mockUpdatedUser);
    });
  });

  describe('remove', () => {
    it('should remove user', async () => {
      const mockResult = { count: 1 };

      jest.spyOn(PrismaService.prototype, '$queryRawUnsafe').mockResolvedValue(mockResult);

      const result = await service.remove(1);
      expect(result).toEqual(mockResult);
    });
  });
});

import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { ResourceNotFoundException } from '../common/exceptions/resource-not-found.exception';
import { CreateUserDto, UserRole } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { LoginDto } from './dto/login.dto';
import { plainToInstance } from 'class-transformer';

export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  role: string;
  createdAt: Date;
}

@Injectable()
export class UsersService {
  private users: User[] = [
    {
      id: 1,
      name: 'Administrator',
      email: 'admin@example.com',
      password: 'hashed_password',
      role: UserRole.ADMIN,
      createdAt: new Date(),
    },
  ];

  private nextId = 2;

  async findAll(): Promise<UserResponseDto[]> {
    return this.users.map(user =>
      plainToInstance(UserResponseDto, user, { excludeExtraneousValues: true })
    );
  }

  async findOne(id: number): Promise<UserResponseDto> {
    const user = this.users.find(u => u.id === id);
    if (!user) {
      throw new ResourceNotFoundException('User', id);
    }
    return plainToInstance(UserResponseDto, user, { excludeExtraneousValues: true });
  }

  async findByEmail(email: string): Promise<User | undefined> {
    return this.users.find(u => u.email === email);
  }

  async create(createUserDto: CreateUserDto): Promise<UserResponseDto> {
    const existing = this.users.find(u => u.email === createUserDto.email);
    if (existing) {
      throw new ConflictException('Email sudah terdaftar');
    }

    const user: User = {
      id: this.nextId++,
      name: createUserDto.name,
      email: createUserDto.email,
      password: createUserDto.password, // Simulasi, seharusnya di-hash
      role: createUserDto.role || UserRole.USER,
      createdAt: new Date(),
    };

    this.users.push(user);
    return plainToInstance(UserResponseDto, user, { excludeExtraneousValues: true });
  }

  async update(id: number, updateUserDto: UpdateUserDto): Promise<UserResponseDto> {
    const userIndex = this.users.findIndex(u => u.id === id);
    if (userIndex === -1) {
      throw new ResourceNotFoundException('User', id);
    }

    this.users[userIndex] = {
      ...this.users[userIndex],
      ...updateUserDto,
    };

    return plainToInstance(UserResponseDto, this.users[userIndex], {
      excludeExtraneousValues: true
    });
  }

  async login(loginDto: LoginDto) {
    const user = await this.findByEmail(loginDto.email);
    if (!user || user.password !== loginDto.password) {
      throw new UnauthorizedException('Email atau password salah');
    }
    return {
      accessToken: `fake-token-${user.id}-${user.role}`, // Token simulasi
      user: plainToInstance(UserResponseDto, user, { excludeExtraneousValues: true }),
    };
  }

  async remove(id: number): Promise<void> {
    const userIndex = this.users.findIndex(u => u.id === id);
    if (userIndex === -1) {
      throw new ResourceNotFoundException('User', id);
    }
    this.users.splice(userIndex, 1);
  }
}
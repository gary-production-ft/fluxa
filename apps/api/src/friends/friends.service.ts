import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class FriendsService {
  constructor(private prisma: PrismaService) {}

  async sendInvite(requesterId: string, handle: string) {
    const target = await this.prisma.user.findUnique({ where: { handle } });
    if (!target) throw new NotFoundException("Player handle not found");
    if (target.id === requesterId) {
      throw new BadRequestException("Cannot add yourself as a friend");
    }

    return this.prisma.friendship.upsert({
      where: {
        requesterId_addresseeId: { requesterId, addresseeId: target.id },
      },
      update: {},
      create: { requesterId, addresseeId: target.id, status: "pending" },
    });
  }

  async acceptInvite(userId: string, friendshipId: string) {
    const f = await this.prisma.friendship.findUnique({
      where: { id: friendshipId },
    });
    if (!f || f.addresseeId !== userId) {
      throw new NotFoundException("Friend request not found");
    }
    return this.prisma.friendship.update({
      where: { id: friendshipId },
      data: { status: "accepted" },
    });
  }

  async listFriends(userId: string) {
    const rows = await this.prisma.friendship.findMany({
      where: {
        OR: [{ requesterId: userId }, { addresseeId: userId }],
      },
      include: {
        requester: { select: { id: true, name: true, handle: true, level: true, totalXp: true, rankTitle: true } },
        addressee: { select: { id: true, name: true, handle: true, level: true, totalXp: true, rankTitle: true } },
      },
    });
    return rows.map((r) => ({
      id: r.id,
      status: r.status,
      friend: r.requesterId === userId ? r.addressee : r.requester,
    }));
  }
}

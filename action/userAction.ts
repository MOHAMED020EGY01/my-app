"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

const requireUser = async () => {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }
  return userId;
};

export const getUserListAction = async (userId: string | null) => {
  const currentUserId = await requireUser();
  if (userId !== currentUserId) {
    return [];
  }
  const users = await prisma.user.findMany(
    {
      where: {
        userId: currentUserId,
      },
      orderBy: { createdAt: "desc" }
    }
  );
  return users;
};
export const getUserAction = async () => {};

export const createUserAction = async ({
  name,
  email,
  profile,
  userId,
}: {
  name: string;
  email: string;
  profile: string;
  userId?: string | null;
}) => {
  const currentUserId = await requireUser();
  if (userId !== currentUserId) {
    throw new Error("Unauthorized");
  }
  await prisma.user.create({
    data: {
      name: name,
      email: email,
      profile: profile,
      userId: currentUserId,
    },
  });
  revalidatePath("/");
};

export const updateUserAction = async ({ id, name, email, profile }: { id: string; name: string; email: string; profile: string }) => {
  const currentUserId = await requireUser();
  await prisma.user.updateMany({
    where: {
      id: id,
      userId: currentUserId,
    },
    data: {
      name: name,
      email: email,
      profile: profile,
    },
  });
  revalidatePath("/");
};


export const deleteUserAction = async ({ id }: { id: string }) => {
  const currentUserId = await requireUser();
  await prisma.user.deleteMany({
    where: {
      id: id,
      userId: currentUserId,
    },
  });
  revalidatePath("/");
};

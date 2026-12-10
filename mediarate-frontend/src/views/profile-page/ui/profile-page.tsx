"use client";

import { useSession } from "@/src/entities/session";
import { UserAvatar, UserProfile } from "@/src/entities/user";
import { Typography } from "@/src/shared/components/typography";
import { Button } from "@/src/shared/components/ui/button";
import Image from "next/image";
import { useState } from "react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/src/shared/components/ui/tabs";
import { UserReviews } from "@/src/widgets/user-reviews";
import { UserStatuses } from "@/src/widgets/user-statuses";
import { UserLists } from "@/src/widgets/user-lists";
import { EditProfileDialog } from "./edit-profile-dialog";

interface ProfilePageProps {
  // * loaded on the server by the route page
  profile: UserProfile;
}

export function ProfilePage({ profile }: ProfilePageProps) {
  const [isEditModalOpen, setEditModalOpen] = useState(false);

  const session = useSession();
  const isOwner = profile.id === session?.id;

  return (
    <div className="mt-5">
      <div className="flex flex-col gap-12 sm:gap-15">
        <div className="relative bg-muted w-full aspect-3/1 max-h-70 rounded-sm border border-border">
          {profile.bannerUrl && (
            <Image
              src={profile.bannerUrl}
              // * the backend has already resized and compressed it
              unoptimized
              alt=""
              fill
              sizes="100vw"
              loading="eager"
              className="object-cover rounded-sm"
            />
          )}
          <UserAvatar
            userData={profile}
            className="size-20 sm:size-35 absolute -bottom-10 left-4 sm:left-5"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 ml-4 sm:ml-10">
          <div className="flex flex-wrap items-baseline gap-x-6 wrap-anywhere">
            <Typography variant={"h2"}>{profile.displayName}</Typography>
            <Typography variant={"p"}>{`@${profile.username}`}</Typography>
          </div>
          {isOwner && (
            <Button variant={"outline"} onClick={() => setEditModalOpen(true)}>
              Edit profile
            </Button>
          )}
        </div>
      </div>
      <div className="mt-10">
        <Tabs defaultValue="reviews">
          <TabsList variant="line">
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
            <TabsTrigger value="statuses">Statuses</TabsTrigger>
            <TabsTrigger value="lists">Lists</TabsTrigger>
          </TabsList>
          <TabsContent value="reviews" className="mt-4">
            <UserReviews username={profile.username} />
          </TabsContent>
          <TabsContent value="statuses" className="mt-4">
            <UserStatuses username={profile.username} />
          </TabsContent>
          <TabsContent value="lists" className="mt-4">
            <UserLists username={profile.username} isOwner={isOwner} />
          </TabsContent>
        </Tabs>
      </div>
      <EditProfileDialog
        open={isEditModalOpen}
        onOpenChange={setEditModalOpen}
      />
    </div>
  );
}

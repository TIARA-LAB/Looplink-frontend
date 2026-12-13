"use client";

import { useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";

export function Sidebar() {
  return (
    <div>
      <Icon name="leaf" size={22} />
      <Button>Test</Button>
    </div>
  );
}
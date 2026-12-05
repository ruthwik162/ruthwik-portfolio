"use client";

import * as React from "react";
import { HugeiconsIcon, type HugeiconsProps, type IconSvgElement } from "@hugeicons/react";
import {
  Activity01Icon,
  Add01Icon,
  AlertCircleIcon,
  ArrowDataTransferHorizontalIcon,
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowLeft02Icon,
  ArrowRight01Icon,
  ArrowRight02Icon,
  ArrowUp01Icon,
  ArrowUpDownIcon,
  ArrowUpLeft01Icon,
  ArrowUpRight01Icon,
  BarChartHorizontalIcon,
  BarChartIcon,
  Briefcase01Icon,
  Calendar03Icon,
  CalendarAdd01Icon,
  CalendarCheckIn01Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  CheckmarkSquare02Icon,
  Clock01Icon,
  Copy01Icon,
  CreditCardIcon,
  DashboardSquare02Icon,
  DashedLineCircleIcon,
  Delete02Icon,
  DiamondIcon,
  Download01Icon,
  File02Icon,
  FileAddIcon,
  Flag02Icon,
  Folder02Icon,
  InboxIcon,
  InformationCircleIcon,
  Invoice02Icon,
  KanbanIcon,
  Key01Icon,
  Layers01Icon,
  LeftToRightListDashIcon,
  Link01Icon,
  LinkSquare02Icon,
  Loading03Icon,
  Logout01Icon,
  Menu01Icon,
  Message01Icon,
  MoreHorizontalIcon,
  Notification01Icon,
  NotificationOff01Icon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
  PanelRightIcon,
  PencilEdit02Icon,
  PlayIcon,
  RecordIcon,
  Refresh01Icon,
  RepeatIcon,
  RupeeIcon,
  Search01Icon,
  SecurityCheckIcon,
  SentIcon,
  Settings01Icon,
  SparklesIcon,
  SquareLock02Icon,
  StarIcon,
  StopIcon,
  Sun01Icon,
  Tick02Icon,
  TickDouble02Icon,
  UnavailableIcon,
  UserMultipleIcon,
  Wallet01Icon,
} from "@hugeicons/core-free-icons";

export type ManageIconProps = Omit<HugeiconsProps, "icon">;

function createHugeIcon(iconData: IconSvgElement, displayName: string) {
  function HugeIcon({ size = 16, ...props }: ManageIconProps) {
    return <HugeiconsIcon icon={iconData} size={size} {...props} />;
  }
  HugeIcon.displayName = displayName;
  return HugeIcon;
}

export const Activity = createHugeIcon(Activity01Icon, "Activity");
export const AlertCircle = createHugeIcon(AlertCircleIcon, "AlertCircle");
export const ArrowLeft = createHugeIcon(ArrowLeft02Icon, "ArrowLeft");
export const ArrowRight = createHugeIcon(ArrowRight02Icon, "ArrowRight");
export const ArrowRightLeft = createHugeIcon(ArrowDataTransferHorizontalIcon, "ArrowRightLeft");
export const ArrowUpDown = createHugeIcon(ArrowUpDownIcon, "ArrowUpDown");
export const ArrowUpLeft = createHugeIcon(ArrowUpLeft01Icon, "ArrowUpLeft");
export const ArrowUpRight = createHugeIcon(ArrowUpRight01Icon, "ArrowUpRight");
export const Ban = createHugeIcon(UnavailableIcon, "Ban");
export const BarChart3 = createHugeIcon(BarChartIcon, "BarChart3");
export const Bell = createHugeIcon(Notification01Icon, "Bell");
export const BellOff = createHugeIcon(NotificationOff01Icon, "BellOff");
export const Briefcase = createHugeIcon(Briefcase01Icon, "Briefcase");
export const CalendarClock = createHugeIcon(CalendarCheckIn01Icon, "CalendarClock");
export const CalendarDays = createHugeIcon(Calendar03Icon, "CalendarDays");
export const CalendarPlus = createHugeIcon(CalendarAdd01Icon, "CalendarPlus");
export const Check = createHugeIcon(Tick02Icon, "Check");
export const CheckCheck = createHugeIcon(TickDouble02Icon, "CheckCheck");
export const CheckCircle2 = createHugeIcon(CheckmarkCircle02Icon, "CheckCircle2");
export const CheckSquare = createHugeIcon(CheckmarkSquare02Icon, "CheckSquare");
export const ChevronDown = createHugeIcon(ArrowDown01Icon, "ChevronDown");
export const ChevronLeft = createHugeIcon(ArrowLeft01Icon, "ChevronLeft");
export const ChevronRight = createHugeIcon(ArrowRight01Icon, "ChevronRight");
export const ChevronUp = createHugeIcon(ArrowUp01Icon, "ChevronUp");
export const CircleDashed = createHugeIcon(DashedLineCircleIcon, "CircleDashed");
export const CircleDot = createHugeIcon(RecordIcon, "CircleDot");
export const Clock = createHugeIcon(Clock01Icon, "Clock");
export const Copy = createHugeIcon(Copy01Icon, "Copy");
export const CreditCard = createHugeIcon(CreditCardIcon, "CreditCard");
export const Diamond = createHugeIcon(DiamondIcon, "Diamond");
export const Download = createHugeIcon(Download01Icon, "Download");
export const ExternalLink = createHugeIcon(LinkSquare02Icon, "ExternalLink");
export const FilePlus2 = createHugeIcon(FileAddIcon, "FilePlus2");
export const FileText = createHugeIcon(File02Icon, "FileText");
export const Flag = createHugeIcon(Flag02Icon, "Flag");
export const FolderOpen = createHugeIcon(Folder02Icon, "FolderOpen");
export const GanttChart = createHugeIcon(BarChartHorizontalIcon, "GanttChart");
export const Inbox = createHugeIcon(InboxIcon, "Inbox");
export const IndianRupee = createHugeIcon(RupeeIcon, "IndianRupee");
export const Info = createHugeIcon(InformationCircleIcon, "Info");
export const Kanban = createHugeIcon(KanbanIcon, "Kanban");
export const KeyRound = createHugeIcon(Key01Icon, "KeyRound");
export const Layers = createHugeIcon(Layers01Icon, "Layers");
export const LayoutGrid = createHugeIcon(DashboardSquare02Icon, "LayoutGrid");
export const Link2 = createHugeIcon(Link01Icon, "Link2");
export const List = createHugeIcon(LeftToRightListDashIcon, "List");
export const Loader = createHugeIcon(Loading03Icon, "Loader");
export const Lock = createHugeIcon(SquareLock02Icon, "Lock");
export const LogOut = createHugeIcon(Logout01Icon, "LogOut");
export const Menu = createHugeIcon(Menu01Icon, "Menu");
export const MessageSquare = createHugeIcon(Message01Icon, "MessageSquare");
export const MoreHorizontal = createHugeIcon(MoreHorizontalIcon, "MoreHorizontal");
export const PanelLeftClose = createHugeIcon(PanelLeftCloseIcon, "PanelLeftClose");
export const PanelLeftOpen = createHugeIcon(PanelLeftOpenIcon, "PanelLeftOpen");
export const PanelRight = createHugeIcon(PanelRightIcon, "PanelRight");
export const Pencil = createHugeIcon(PencilEdit02Icon, "Pencil");
export const Play = createHugeIcon(PlayIcon, "Play");
export const Plus = createHugeIcon(Add01Icon, "Plus");
export const Receipt = createHugeIcon(Invoice02Icon, "Receipt");
export const Repeat = createHugeIcon(RepeatIcon, "Repeat");
export const RotateCcw = createHugeIcon(Refresh01Icon, "RotateCcw");
export const Search = createHugeIcon(Search01Icon, "Search");
export const Send = createHugeIcon(SentIcon, "Send");
export const Settings = createHugeIcon(Settings01Icon, "Settings");
export const ShieldCheck = createHugeIcon(SecurityCheckIcon, "ShieldCheck");
export const Sparkles = createHugeIcon(SparklesIcon, "Sparkles");
export const Square = createHugeIcon(StopIcon, "Square");
export const Star = createHugeIcon(StarIcon, "Star");
export const Sun = createHugeIcon(Sun01Icon, "Sun");
export const Trash2 = createHugeIcon(Delete02Icon, "Trash2");
export const Users = createHugeIcon(UserMultipleIcon, "Users");
export const Wallet = createHugeIcon(Wallet01Icon, "Wallet");
export const X = createHugeIcon(Cancel01Icon, "X");

export { HugeiconsIcon };

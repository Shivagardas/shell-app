import { Component, Input } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { NativeWidgetConfig } from '../../core/models/shell-config';
import { MfeAdminPanelComponent } from '../../admin/mfe-admin-panel.component';

@Component({
  selector: 'app-native-widget',
  standalone: true,
  imports: [LucideAngularModule, MfeAdminPanelComponent],
  templateUrl: './native-widget.component.html',
  styleUrl: './native-widget.component.css',
})
export class NativeWidgetComponent {
  @Input({ required: true }) config!: NativeWidgetConfig;

  readonly metrics = [
    { label: 'Active users', value: '12,480', delta: '+8.2%', tone: 'green' },
    { label: 'Open orders', value: '1,284', delta: '-3.1%', tone: 'blue' },
    { label: 'On-time rate', value: '96.4%', delta: '+1.7%', tone: 'green' },
    { label: 'Exceptions', value: '23', delta: '4 urgent', tone: 'red' },
  ];

  readonly activity = [
    { icon: 'circle-check', title: 'Release 8.14 deployed', meta: 'Platform · 12 min ago', tone: 'green' },
    { icon: 'file-chart-column', title: 'Executive report refreshed', meta: 'Analytics · 31 min ago', tone: 'blue' },
    { icon: 'package-check', title: 'Order batch 4421 completed', meta: 'Fulfilment · 1 hr ago', tone: 'green' },
    { icon: 'triangle-alert', title: 'Inventory threshold reached', meta: 'Chicago DC · 2 hrs ago', tone: 'red' },
  ];

  readonly patients = [
    { name: 'Maya Thompson', id: 'MRN 483920', need: 'Cardiology review', time: '08:30', status: 'Ready' },
    { name: 'Robert Chen', id: 'MRN 294118', need: 'Medication reconciliation', time: '09:15', status: 'Review' },
    { name: 'Amelia Davis', id: 'MRN 710542', need: 'Discharge planning', time: '10:00', status: 'Waiting' },
    { name: 'Noah Williams', id: 'MRN 638201', need: 'Post-op assessment', time: '10:30', status: 'Ready' },
  ];

  readonly transactions = [
    { merchant: 'Northstar Logistics', reference: 'ACH-830194', amount: '$84,220.00', risk: 'High', status: 'Held' },
    { merchant: 'Beacon Materials', reference: 'WIRE-294105', amount: '$27,840.50', risk: 'Low', status: 'Cleared' },
    { merchant: 'Orchid Commerce', reference: 'CARD-710442', amount: '$12,418.20', risk: 'Medium', status: 'Review' },
    { merchant: 'Summit Retail Group', reference: 'ACH-538119', amount: '$9,615.00', risk: 'Low', status: 'Cleared' },
    { merchant: 'Helix Services', reference: 'WIRE-102947', amount: '$6,902.40', risk: 'Medium', status: 'Review' },
  ];

  readonly hotels = [
    {
      name: 'Harbor Grand',
      location: 'Chicago, Illinois',
      rate: '$289',
      image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80',
      tags: ['Lake view', 'Spa'],
    },
    {
      name: 'The Juniper House',
      location: 'Austin, Texas',
      rate: '$214',
      image: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=900&q=80',
      tags: ['Pool', 'Downtown'],
    },
    {
      name: 'North Coast Lodge',
      location: 'Portland, Oregon',
      rate: '$176',
      image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=900&q=80',
      tags: ['Breakfast', 'Pet friendly'],
    },
  ];

  readonly media = [
    {
      title: 'Signal Lost',
      meta: 'Thriller · 2026',
      image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Beyond the Ridge',
      meta: 'Adventure · 8 episodes',
      image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Blue Hour',
      meta: 'Drama · 1h 48m',
      image: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'The Last Service',
      meta: 'Documentary · 54m',
      image: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=900&q=80',
    },
  ];
}

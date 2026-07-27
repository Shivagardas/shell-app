import { Component, Input } from '@angular/core';
import { CatalogItem } from '../models/widget-inputs';

@Component({
  selector: 'enterprise-content-catalog',
  standalone: true,
  templateUrl: './content-catalog.component.html',
  styleUrl: './content-catalog.component.css',
})
export class ContentCatalogComponent {
  @Input() title = 'Featured properties';
  @Input() items: CatalogItem[] = [
    {
      id: 'harbor-grand',
      title: 'Harbor Grand',
      eyebrow: 'Chicago, Illinois',
      description: 'Contemporary lakefront rooms with flexible work and relaxation spaces.',
      image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80',
      meta: '$289 / night',
      tags: ['Lake view', 'Spa'],
    },
    {
      id: 'juniper-house',
      title: 'The Juniper House',
      eyebrow: 'Austin, Texas',
      description: 'A design-led downtown stay close to dining and live music.',
      image: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=900&q=80',
      meta: '$214 / night',
      tags: ['Pool', 'Downtown'],
    },
    {
      id: 'north-coast',
      title: 'North Coast Lodge',
      eyebrow: 'Portland, Oregon',
      description: 'Warm modern rooms with locally sourced breakfast and quiet garden views.',
      image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=900&q=80',
      meta: '$176 / night',
      tags: ['Breakfast', 'Pet friendly'],
    },
  ];
}

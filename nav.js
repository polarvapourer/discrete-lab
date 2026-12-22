// Shared navigation module for Discrete Lab
// Provides consistent navigation structure across all pages

export const navLinks = [
  {href: './', label: 'Workspace', id: 'practice', isButton: true},
  {href: './?generator=1', label: 'Generator', id: 'generate'},
  {href: './paper.html', label: 'Paper practice', id: 'paper'},
  {href: './term-test.html', label: 'Term test', id: 'term-test'},
  {href: './exam.html', label: 'January exam', id: 'exam'},
  {href: './sets.html', label: 'Set calculator', id: 'sets'},
  {href: './notes.html', label: 'Notes', id: 'notes'},
  {href: './history.html', label: 'Attempt history', id: 'history'},
];

// Navigation is rendered in HTML with aria-current already set correctly
// This module provides utility for future enhancements
export function getNavElement() {
  return document.querySelector('nav');
}
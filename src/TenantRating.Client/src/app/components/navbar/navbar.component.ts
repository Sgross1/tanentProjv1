import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent {
  authService = inject(AuthService);

  showModal(type: string) {
    const modal = document.getElementById('info_modal') as HTMLDialogElement;
    const title = document.getElementById('modal-title');
    const content = document.getElementById('modal-content');

    if (modal && title && content) {
      if (type === 'about') {
        title.innerText = 'אודותינו';
        content.innerText = 'TenantRating מחברת בין שוכרים לבעלי דירות בצורה אמינה ובטוחה.';
      } else if (type === 'calc') {
        title.innerText = 'איך הציון מחושב?';
        content.innerText = 'אנחנו מנתחים את תלושי השכר, מחסרים הוצאות תלויות (כגון ילדים), ומוסיפים בונוסים על ותק ופנסיה כדי להגיע לציון האמינות.';
      } else if (type === 'faq') {
        title.innerText = 'שאלות ותשובות';
        content.innerText = 'ש: האם זה בטוח? ת: כן, אנחנו מוחקים את הקבצים מיד לאחר הניתוח.';
      } else if (type === 'contact') {
        title.innerText = 'צור קשר';
        content.innerText = 'מייל לתמיכה: support@tenantrating.com';
      }
      modal.showModal();
    }
  }
}

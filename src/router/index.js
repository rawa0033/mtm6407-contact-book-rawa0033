import { createRouter, createWebHashHistory } from 'vue-router'
import ContactList from '../views/ContactList.vue'
import ContactDetails from '../views/ContactDetails.vue'
import ContactForm from '../views/ContactForm.vue'
import NotFound from '../views/NotFound.vue'

export default createRouter({
  // Hash routes also work when refreshing a nested view on GitHub Pages.
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      name: 'contacts',
      component: ContactList,
      meta: { title: 'Contact book' },
    },
    {
      path: '/contacts/new',
      name: 'new-contact',
      component: ContactForm,
      meta: { title: 'New contact' },
    },
    {
      path: '/contacts/:id/edit',
      name: 'edit-contact',
      component: ContactForm,
      meta: { title: 'Edit contact' },
    },
    {
      path: '/contacts/:id',
      name: 'contact-details',
      component: ContactDetails,
      meta: { title: 'Contact details' },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: NotFound,
      meta: { title: 'Page not found' },
    },
  ],
  scrollBehavior: () => ({ top: 0 }),
})
